import { prisma } from '@/config/prisma';
import { logger } from '@/config/logger';
import { encrypt, decrypt } from '@/lib/encryption';
import { ApiError } from '@/middleware/error-handler';
import {
  buildAuthUrl,
  exchangeCode,
  getActivityStreams,
  listActivities,
  refreshToken,
  STRAVA_RIDE_TYPES,
  verifyState,
  type StravaActivitySummary,
} from '@/lib/strava';
import { enqueue } from '@/jobs';
import { lineLengthMeters, computeMaxSpeedKmh, computeElevation, bboxOf, bboxToWktPolygon, toWktLineString, type Coord4 } from '@/lib/geo';

export function getAuthUrl(userId: string): { url: string } {
  return { url: buildAuthUrl(userId).url };
}

export async function connect(userId: string, code: string, state: string): Promise<{ athlete_id: number }> {
  if (!verifyState(state, userId)) throw new ApiError('STRAVA_STATE_INVALID', 'Bad state', 400);
  const tok = await exchangeCode(code);
  if (!tok.athlete?.id) throw new ApiError('STRAVA_NO_ATHLETE', 'No athlete returned', 502);
  await prisma.stravaConnection.upsert({
    where: { userId },
    create: {
      userId,
      athleteId: BigInt(tok.athlete.id),
      accessToken: encrypt(tok.access_token),
      refreshToken: encrypt(tok.refresh_token),
      tokenExpiresAt: new Date(tok.expires_at * 1000),
    },
    update: {
      athleteId: BigInt(tok.athlete.id),
      accessToken: encrypt(tok.access_token),
      refreshToken: encrypt(tok.refresh_token),
      tokenExpiresAt: new Date(tok.expires_at * 1000),
    },
  });
  await enqueue('strava-sync', { userId });
  return { athlete_id: tok.athlete.id };
}

export async function ensureValidToken(userId: string): Promise<string> {
  const conn = await prisma.stravaConnection.findUnique({ where: { userId } });
  if (!conn) throw new ApiError('STRAVA_NOT_CONNECTED', 'Strava not connected', 404);
  if (conn.tokenExpiresAt.getTime() > Date.now() + 60_000) {
    return decrypt(conn.accessToken);
  }
  const fresh = await refreshToken(decrypt(conn.refreshToken));
  await prisma.stravaConnection.update({
    where: { userId },
    data: {
      accessToken: encrypt(fresh.access_token),
      refreshToken: encrypt(fresh.refresh_token),
      tokenExpiresAt: new Date(fresh.expires_at * 1000),
    },
  });
  return fresh.access_token;
}

export async function runSync(userId: string): Promise<void> {
  const conn = await prisma.stravaConnection.findUnique({ where: { userId } });
  if (!conn) throw new ApiError('STRAVA_NOT_CONNECTED', 'Strava not connected', 404);
  await prisma.stravaConnection.update({
    where: { userId },
    data: { syncStatus: 'running' },
  });
  try {
    let page = 1;
    const after = conn.lastSyncedAt ? Math.floor(conn.lastSyncedAt.getTime() / 1000) : 0;
    let total = 0;
    while (true) {
      const accessToken = await ensureValidToken(userId);
      const acts = await listActivities(accessToken, { page, perPage: 50, after });
      if (acts.length === 0) break;
      for (const a of acts) {
        if (!STRAVA_RIDE_TYPES.has(a.sport_type ?? a.type)) continue;
        const existing = await prisma.ride.findFirst({
          where: { userId, source: 'strava', externalId: String(a.id) },
        });
        if (existing) continue;
        try {
          await importStravaActivity(userId, accessToken, a);
          total += 1;
        } catch (err) {
          logger.warn({ err, activityId: a.id }, 'Strava activity import failed');
        }
        // be polite — 1s between activity stream fetches
        await new Promise((r) => setTimeout(r, 1000));
      }
      if (acts.length < 50) break;
      page += 1;
    }
    await prisma.stravaConnection.update({
      where: { userId },
      data: {
        lastSyncedAt: new Date(),
        totalImported: { increment: total },
        syncStatus: 'idle',
      },
    });
  } catch (err) {
    await prisma.stravaConnection.update({
      where: { userId },
      data: { syncStatus: 'error' },
    });
    throw err;
  }
}

async function importStravaActivity(
  userId: string,
  accessToken: string,
  act: StravaActivitySummary,
): Promise<void> {
  const streams = await getActivityStreams(accessToken, act.id);
  const latlng = streams.latlng?.data ?? [];
  if (latlng.length < 10) return;
  const altitude = streams.altitude?.data ?? [];
  const time = streams.time?.data ?? [];
  const startedAt = new Date(act.start_date);
  const startedAtSec = Math.floor(startedAt.getTime() / 1000);
  const track: Coord4[] = latlng.map((p, i) => [
    p[1],
    p[0],
    altitude[i] ?? 0,
    startedAtSec + (time[i] ?? i),
  ]);

  const distance = act.distance || lineLengthMeters(track);
  const wktTrack = toWktLineString(track);
  const wktBounds = bboxToWktPolygon(bboxOf(track));
  const maxSpeedKmh = act.max_speed ? act.max_speed * 3.6 : computeMaxSpeedKmh(track);
  const elev = computeElevation(track);
  const movingSeconds = act.moving_time || track.length;
  const endedAt = new Date(startedAt.getTime() + act.elapsed_time * 1000);

  const inserted = await prisma.$queryRaw<Array<{ id: string }>>`
    INSERT INTO rides (
      id, user_id, source, external_id, started_at, ended_at,
      distance_meters, duration_seconds, moving_seconds, max_speed_kmh, avg_speed_kmh,
      elevation_gain_m, elevation_loss_m, vehicle_type,
      track_geom, track_simplified, bounds, processing_status, created_at
    ) VALUES (
      gen_random_uuid(), ${userId}::uuid, 'strava', ${String(act.id)},
      ${startedAt}, ${endedAt},
      ${distance}, ${act.elapsed_time}, ${movingSeconds},
      ${maxSpeedKmh}, ${(distance / Math.max(1, movingSeconds)) * 3.6},
      ${act.total_elevation_gain ?? elev.gain}, ${elev.loss},
      'motorcycle',
      ST_GeogFromText(${`SRID=4326;${wktTrack}`}),
      ST_GeogFromText('SRID=4326;' || ST_AsText(ST_Simplify(ST_GeomFromText(${wktTrack}, 4326), 0.0001))),
      ST_GeogFromText(${`SRID=4326;${wktBounds}`}),
      'pending', now()
    )
    ON CONFLICT (user_id, source, external_id) WHERE external_id IS NOT NULL DO NOTHING
    RETURNING id
  `;
  const rideId = inserted[0]?.id;
  if (rideId) {
    await enqueue('process-ride', { rideId });
    await enqueue('enrich-weather', { rideId });
  }
}

export async function getSyncStatus(userId: string) {
  const conn = await prisma.stravaConnection.findUnique({
    where: { userId },
    select: { syncStatus: true, totalImported: true, lastSyncedAt: true },
  });
  if (!conn) throw new ApiError('STRAVA_NOT_CONNECTED', 'Strava not connected', 404);
  return {
    status: conn.syncStatus,
    total: conn.totalImported,
    last_synced_at: conn.lastSyncedAt,
  };
}

export async function disconnect(userId: string): Promise<void> {
  await prisma.stravaConnection.deleteMany({ where: { userId } });
}
