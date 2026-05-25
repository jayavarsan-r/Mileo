import { Prisma } from '@prisma/client';
import { prisma } from '@/config/prisma';
import { ApiError } from '@/middleware/error-handler';
import {
  bboxOf,
  bboxToWktPolygon,
  computeElevation,
  computeMaxSpeedKmh,
  computeMovingSeconds,
  lineLengthMeters,
  toWktLineString,
  type Coord4,
} from '@/lib/geo';
import type { CreateRideInput } from '@/validators/ride.validators';
import { enqueue } from '@/jobs';

const MIN_DISTANCE_METERS = 1000;
const SIMPLIFY_TOLERANCE_DEGREES = 0.0001;

interface RideRow {
  id: string;
  user_id: string;
  source: string;
  external_id: string | null;
  started_at: Date;
  ended_at: Date;
  distance_meters: string;
  duration_seconds: number;
  moving_seconds: number;
  max_speed_kmh: string | null;
  avg_speed_kmh: string | null;
  elevation_gain_m: string | null;
  elevation_loss_m: string | null;
  vehicle_type: string;
  weather: unknown;
  processing_status: string;
  created_at: Date;
}

export async function createRide(userId: string, input: CreateRideInput): Promise<RideRow> {
  const track = input.track.coordinates as Coord4[];
  if (track.length < 10) {
    throw new ApiError('TRACK_TOO_SHORT', 'Track must have at least 10 points', 400);
  }
  const distance = input.client_stats?.distance_meters ?? lineLengthMeters(track);
  if (distance < MIN_DISTANCE_METERS) {
    throw new ApiError('TRACK_TOO_SHORT', `Track must be at least ${MIN_DISTANCE_METERS}m`, 400);
  }

  const startedAt = new Date(input.started_at);
  const endedAt = new Date(input.ended_at);
  const durationSeconds = Math.max(0, Math.round((endedAt.getTime() - startedAt.getTime()) / 1000));
  const movingSeconds = computeMovingSeconds(track) || durationSeconds;
  const maxSpeed = input.client_stats?.max_speed_kmh ?? computeMaxSpeedKmh(track);
  const elev = computeElevation(track);
  const elevGain = input.client_stats?.elevation_gain_m ?? elev.gain;
  const avgSpeed = movingSeconds > 0 ? (distance / movingSeconds) * 3.6 : 0;

  const wktTrack = toWktLineString(track);
  const wktBounds = bboxToWktPolygon(bboxOf(track));

  // Insert via raw SQL so we can write geography columns and apply ST_Simplify in one statement.
  const rows = await prisma.$queryRaw<RideRow[]>`
    INSERT INTO rides (
      id, user_id, source, external_id, started_at, ended_at,
      distance_meters, duration_seconds, moving_seconds, max_speed_kmh, avg_speed_kmh,
      elevation_gain_m, elevation_loss_m, vehicle_type,
      track_geom, track_simplified, bounds, processing_status, created_at
    ) VALUES (
      gen_random_uuid(), ${userId}::uuid, ${input.source}, ${input.external_id ?? null},
      ${startedAt}, ${endedAt},
      ${distance}, ${durationSeconds}, ${movingSeconds}, ${maxSpeed}, ${avgSpeed},
      ${elevGain}, ${elev.loss}, ${input.vehicle_type},
      ST_GeogFromText(${`SRID=4326;${wktTrack}`}),
      ST_GeogFromText(
        'SRID=4326;' || ST_AsText(
          ST_Simplify(ST_GeomFromText(${wktTrack}, 4326), ${SIMPLIFY_TOLERANCE_DEGREES})
        )
      ),
      ST_GeogFromText(${`SRID=4326;${wktBounds}`}),
      'pending', now()
    )
    RETURNING id, user_id, source, external_id, started_at, ended_at,
              distance_meters::text, duration_seconds, moving_seconds,
              max_speed_kmh::text, avg_speed_kmh::text,
              elevation_gain_m::text, elevation_loss_m::text, vehicle_type,
              weather, processing_status, created_at
  `;
  const ride = rows[0];
  if (!ride) throw new ApiError('RIDE_CREATE_FAILED', 'Failed to create ride', 500);

  await enqueue('process-ride', { rideId: ride.id });
  await enqueue('enrich-weather', { rideId: ride.id });

  return ride;
}

export async function listRides(
  userId: string,
  opts: { cursor?: string; limit: number },
): Promise<Array<RideRow & { track_simplified_geojson: unknown }>> {
  let cursorStartedAt: Date | null = null;
  if (opts.cursor) {
    const cursorRows = await prisma.$queryRaw<Array<{ started_at: Date }>>`
      SELECT started_at FROM rides WHERE id = ${opts.cursor}::uuid AND user_id = ${userId}::uuid
    `;
    cursorStartedAt = cursorRows[0]?.started_at ?? null;
  }
  const cursorClause = cursorStartedAt
    ? Prisma.sql`AND started_at < ${cursorStartedAt}`
    : Prisma.empty;

  return prisma.$queryRaw<Array<RideRow & { track_simplified_geojson: unknown }>>`
    SELECT
      id, user_id, source, external_id, started_at, ended_at,
      distance_meters::text, duration_seconds, moving_seconds,
      max_speed_kmh::text, avg_speed_kmh::text,
      elevation_gain_m::text, elevation_loss_m::text, vehicle_type,
      weather, processing_status, created_at,
      ST_AsGeoJSON(ST_Simplify(track_simplified::geometry, 0.0005))::jsonb AS track_simplified_geojson
    FROM rides
    WHERE user_id = ${userId}::uuid
      AND deleted_at IS NULL
      ${cursorClause}
    ORDER BY started_at DESC
    LIMIT ${opts.limit}
  `;
}

export async function getRide(userId: string, rideId: string) {
  const rows = await prisma.$queryRaw<
    Array<
      RideRow & {
        track_simplified_geojson: unknown;
        new_road_meters: string;
      }
    >
  >`
    SELECT
      r.id, r.user_id, r.source, r.external_id, r.started_at, r.ended_at,
      r.distance_meters::text, r.duration_seconds, r.moving_seconds,
      r.max_speed_kmh::text, r.avg_speed_kmh::text,
      r.elevation_gain_m::text, r.elevation_loss_m::text, r.vehicle_type,
      r.weather, r.processing_status, r.created_at,
      ST_AsGeoJSON(r.track_simplified::geometry)::jsonb AS track_simplified_geojson,
      COALESCE(SUM(s.length_meters) FILTER (WHERE s.first_ride_id = r.id), 0)::text AS new_road_meters
    FROM rides r
    LEFT JOIN user_ridden_segments s ON s.user_id = r.user_id
    WHERE r.id = ${rideId}::uuid
      AND r.user_id = ${userId}::uuid
      AND r.deleted_at IS NULL
    GROUP BY r.id
  `;
  const ride = rows[0];
  if (!ride) throw new ApiError('RIDE_NOT_FOUND', 'Ride not found', 404);

  const photos = await prisma.ridePhoto.findMany({
    where: { rideId },
    orderBy: { sequenceIndex: 'asc' },
  });

  const claimedDistricts = await prisma.userClaimedDistrict.findMany({
    where: { firstRideId: rideId },
    include: { district: { select: { id: true, name: true, stateId: true } } },
  });
  const claimedStates = await prisma.userClaimedState.findMany({
    where: { firstRideId: rideId },
    include: { state: { select: { id: true, name: true } } },
  });

  return { ride, photos, claimedDistricts, claimedStates };
}

export async function softDeleteRide(userId: string, rideId: string): Promise<void> {
  const result = await prisma.ride.updateMany({
    where: { id: rideId, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  if (result.count === 0) throw new ApiError('RIDE_NOT_FOUND', 'Ride not found', 404);

  // Reassign or remove territory claims first-ridden on this ride.
  await prisma.$executeRaw`
    UPDATE user_claimed_districts cd
    SET first_ride_id = next_ride.id, first_claimed_at = next_ride.started_at
    FROM (
      SELECT DISTINCT ON (cd2.id) cd2.id AS claim_id, r.id, r.started_at
      FROM user_claimed_districts cd2
      JOIN rides r
        ON r.user_id = cd2.user_id
       AND r.deleted_at IS NULL
       AND r.id != ${rideId}::uuid
       AND ST_Intersects(r.track_geom, (
         SELECT geom FROM indian_districts WHERE id = cd2.district_id
       ))
      WHERE cd2.first_ride_id = ${rideId}::uuid
      ORDER BY cd2.id, r.started_at ASC
    ) next_ride
    WHERE cd.id = next_ride.claim_id
  `;
  await prisma.$executeRaw`
    DELETE FROM user_claimed_districts
    WHERE first_ride_id = ${rideId}::uuid
  `;

  // Same for state claims.
  await prisma.$executeRaw`
    DELETE FROM user_claimed_states WHERE first_ride_id = ${rideId}::uuid
  `;

  // Drop segments owned exclusively by this ride.
  await prisma.$executeRaw`
    DELETE FROM user_ridden_segments
    WHERE first_ride_id = ${rideId}::uuid AND ride_count = 1
  `;

  await enqueue('rebuild-stats', { userId });
}
