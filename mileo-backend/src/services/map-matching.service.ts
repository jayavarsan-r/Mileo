import { prisma } from '@/config/prisma';
import { logger } from '@/config/logger';
import { chunk, type Coord2, type Coord4 } from '@/lib/geo';
import { matchChunk, MAX_COORDS_PER_REQUEST, type MatchedSegment } from '@/lib/mapbox';

/** Match a full GPS track to OSM way segments via Mapbox. */
export async function matchTrack(
  track: ReadonlyArray<Coord4>,
  opts: { radiusMeters?: number } = {},
): Promise<MatchedSegment[]> {
  const coords: Coord2[] = track.map((c) => [c[0], c[1]]);
  // Overlap of 1 keeps consecutive chunks connected.
  const chunks = chunk(coords, MAX_COORDS_PER_REQUEST, 1);

  const all: MatchedSegment[] = [];
  for (const c of chunks) {
    try {
      const segs = await matchChunk(c, { radiusMeters: opts.radiusMeters ?? 25 });
      all.push(...segs);
    } catch (err) {
      logger.warn({ err }, 'Mapbox chunk failed; continuing');
    }
  }
  return dedupeByWayId(all);
}

function dedupeByWayId(segs: ReadonlyArray<MatchedSegment>): MatchedSegment[] {
  const out = new Map<string, MatchedSegment>();
  for (const s of segs) {
    const key = s.osmWayId.toString();
    if (!out.has(key)) out.set(key, s);
  }
  return [...out.values()];
}

interface UpsertResult {
  newSegmentCount: number;
  reRiddenCount: number;
  newMeters: number;
}

/** Upsert matched segments for a ride. Idempotent. */
export async function upsertSegments(
  userId: string,
  rideId: string,
  rideStartedAt: Date,
  segments: ReadonlyArray<MatchedSegment>,
): Promise<UpsertResult> {
  let newSegmentCount = 0;
  let reRiddenCount = 0;
  let newMeters = 0;

  for (const seg of segments) {
    if (seg.osmWayId === 0n) continue;
    const wkt = `LINESTRING(${seg.geometry.coordinates.map((c) => `${c[0]} ${c[1]}`).join(', ')})`;
    const wayIdStr = seg.osmWayId.toString();

    const rows = await prisma.$queryRaw<Array<{ inserted: boolean; length: string }>>`
      WITH lookup AS (
        SELECT
          (
            SELECT id FROM indian_districts
            WHERE ST_Intersects(geom, ST_GeogFromText(${`SRID=4326;${wkt}`}))
            ORDER BY ST_Area(geom::geometry) DESC
            LIMIT 1
          ) AS district_id,
          (
            SELECT id FROM indian_states
            WHERE ST_Intersects(geom, ST_GeogFromText(${`SRID=4326;${wkt}`}))
            ORDER BY ST_Area(geom::geometry) DESC
            LIMIT 1
          ) AS state_id
      ),
      ins AS (
        INSERT INTO user_ridden_segments (
          id, user_id, osm_way_id, district_id, state_id, geom, length_meters,
          first_ridden_at, first_ride_id, ride_count, road_class
        )
        SELECT
          gen_random_uuid(), ${userId}::uuid, ${wayIdStr}::bigint,
          lookup.district_id, lookup.state_id,
          ST_GeogFromText(${`SRID=4326;${wkt}`}),
          ${seg.distance}, ${rideStartedAt}, ${rideId}::uuid, 1, ${seg.roadClass}
        FROM lookup
        ON CONFLICT (user_id, osm_way_id) DO UPDATE
          SET ride_count = user_ridden_segments.ride_count + 1
        RETURNING (xmax = 0) AS inserted, length_meters::text AS length
      )
      SELECT * FROM ins
    `;
    const r = rows[0];
    if (!r) continue;
    if (r.inserted) {
      newSegmentCount += 1;
      newMeters += Number(r.length);
    } else {
      reRiddenCount += 1;
    }
  }

  return { newSegmentCount, reRiddenCount, newMeters };
}
