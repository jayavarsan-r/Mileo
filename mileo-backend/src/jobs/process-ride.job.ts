import * as Sentry from '@sentry/node';
import { prisma } from '@/config/prisma';
import { logger } from '@/config/logger';
import { matchTrack, upsertSegments } from '@/services/map-matching.service';
import { claimTerritoriesForRide } from '@/services/territory.service';
import { persistStats } from '@/services/coverage.service';
import { captureEvent } from '@/lib/posthog';
import type { Coord4 } from '@/lib/geo';

export async function processRideJob(data: { rideId: string }): Promise<void> {
  const { rideId } = data;
  logger.info({ rideId }, 'process-ride start');

  await prisma.ride.update({
    where: { id: rideId },
    data: { processingStatus: 'matching', processingError: null },
  });

  try {
    const rows = await prisma.$queryRaw<
      Array<{ user_id: string; started_at: Date; track_geojson: { coordinates: Coord4[] } }>
    >`
      SELECT user_id, started_at,
             ST_AsGeoJSON(track_geom::geometry)::jsonb AS track_geojson
      FROM rides WHERE id = ${rideId}::uuid
    `;
    const row = rows[0];
    if (!row) throw new Error('Ride not found');

    const coords = row.track_geojson.coordinates;
    if (!coords || coords.length < 2) throw new Error('Ride has no track');

    const segments = await matchTrack(coords);
    logger.info({ rideId, matched: segments.length }, 'mapbox matching complete');

    if (segments.length > 0) {
      const result = await upsertSegments(row.user_id, rideId, row.started_at, segments);
      logger.info({ rideId, ...result }, 'segments upserted');
    }

    const claims = await claimTerritoriesForRide(row.user_id, rideId, row.started_at);
    logger.info(
      {
        rideId,
        newDistricts: claims.newDistricts.length,
        newStates: claims.newStates.length,
      },
      'territory claims complete',
    );

    await persistStats(row.user_id);

    await prisma.ride.update({
      where: { id: rideId },
      data: { processingStatus: 'complete' },
    });

    captureEvent(row.user_id, 'ride_processed', {
      ride_id: rideId,
      new_districts: claims.newDistricts.length,
      new_states: claims.newStates.length,
    });
    logger.info({ rideId }, 'process-ride done');
  } catch (err) {
    logger.error({ err, rideId }, 'process-ride failed');
    Sentry.captureException(err, { tags: { job: 'process-ride', rideId } });
    await prisma.ride.update({
      where: { id: rideId },
      data: {
        processingStatus: 'failed',
        processingError: err instanceof Error ? err.message : 'Unknown error',
      },
    });
    throw err;
  }
}
