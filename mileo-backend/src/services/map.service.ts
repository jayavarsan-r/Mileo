import { prisma } from '@/config/prisma';

interface Feature {
  type: 'Feature';
  geometry: unknown;
  properties: Record<string, unknown>;
}

interface FeatureCollection {
  type: 'FeatureCollection';
  features: Feature[];
}

const CACHE = new Map<string, { at: number; payload: FeatureCollection }>();
const TTL_MS = 5 * 60 * 1000;

function cacheKey(userId: string, kind: string, parts: ReadonlyArray<string | number>): string {
  return `${userId}|${kind}|${parts.join('|')}`;
}

export async function segmentsInBbox(
  userId: string,
  bbox: { minLng: number; minLat: number; maxLng: number; maxLat: number },
  zoom: number,
): Promise<FeatureCollection> {
  const key = cacheKey(userId, 'seg', [bbox.minLng, bbox.minLat, bbox.maxLng, bbox.maxLat, zoom]);
  const cached = CACHE.get(key);
  if (cached && Date.now() - cached.at < TTL_MS) return cached.payload;

  const tol = zoom < 10 ? 0.001 : zoom < 14 ? 0.0002 : 0;
  const simplifyExpr = tol > 0 ? `ST_Simplify(geom::geometry, ${tol})` : 'geom::geometry';
  const rows = await prisma.$queryRawUnsafe<
    Array<{ geojson: unknown; osm_way_id: string; road_class: string | null; ride_count: number }>
  >(
    `
    SELECT ST_AsGeoJSON(${simplifyExpr})::jsonb AS geojson,
           osm_way_id::text AS osm_way_id,
           road_class,
           ride_count
    FROM user_ridden_segments
    WHERE user_id = $1::uuid
      AND geom && ST_MakeEnvelope($2, $3, $4, $5, 4326)::geography
    LIMIT 50000
    `,
    userId,
    bbox.minLng,
    bbox.minLat,
    bbox.maxLng,
    bbox.maxLat,
  );

  const fc: FeatureCollection = {
    type: 'FeatureCollection',
    features: rows.map((r) => ({
      type: 'Feature',
      geometry: r.geojson,
      properties: {
        osm_way_id: r.osm_way_id,
        road_class: r.road_class,
        ride_count: r.ride_count,
      },
    })),
  };
  CACHE.set(key, { at: Date.now(), payload: fc });
  return fc;
}

export async function territoriesInBbox(
  userId: string,
  bbox: { minLng: number; minLat: number; maxLng: number; maxLat: number },
  level: 'district' | 'state' | 'both',
): Promise<FeatureCollection> {
  const features: Feature[] = [];

  if (level === 'district' || level === 'both') {
    const rows = await prisma.$queryRaw<
      Array<{
        district_id: number;
        state_id: number;
        name: string;
        rarity: string;
        first_claimed_at: Date;
        geojson: unknown;
      }>
    >`
      SELECT d.id AS district_id, d.state_id, d.name, cd.rarity_at_claim AS rarity,
             cd.first_claimed_at,
             ST_AsGeoJSON(d.geom::geometry)::jsonb AS geojson
      FROM user_claimed_districts cd
      JOIN indian_districts d ON d.id = cd.district_id
      WHERE cd.user_id = ${userId}::uuid
        AND d.geom && ST_MakeEnvelope(${bbox.minLng}, ${bbox.minLat}, ${bbox.maxLng}, ${bbox.maxLat}, 4326)::geography
    `;
    for (const r of rows) {
      features.push({
        type: 'Feature',
        geometry: r.geojson,
        properties: {
          kind: 'district',
          district_id: r.district_id,
          state_id: r.state_id,
          name: r.name,
          rarity: r.rarity,
          first_claimed_at: r.first_claimed_at,
        },
      });
    }
  }

  if (level === 'state' || level === 'both') {
    const rows = await prisma.$queryRaw<
      Array<{ state_id: number; name: string; rarity: string; first_claimed_at: Date; geojson: unknown }>
    >`
      SELECT s.id AS state_id, s.name, cs.rarity_at_claim AS rarity, cs.first_claimed_at,
             ST_AsGeoJSON(s.geom::geometry)::jsonb AS geojson
      FROM user_claimed_states cs
      JOIN indian_states s ON s.id = cs.state_id
      WHERE cs.user_id = ${userId}::uuid
        AND s.geom && ST_MakeEnvelope(${bbox.minLng}, ${bbox.minLat}, ${bbox.maxLng}, ${bbox.maxLat}, 4326)::geography
    `;
    for (const r of rows) {
      features.push({
        type: 'Feature',
        geometry: r.geojson,
        properties: {
          kind: 'state',
          state_id: r.state_id,
          name: r.name,
          rarity: r.rarity,
          first_claimed_at: r.first_claimed_at,
        },
      });
    }
  }

  return { type: 'FeatureCollection', features };
}

export async function profileThumbnail(userId: string): Promise<FeatureCollection> {
  const segments = await prisma.$queryRaw<Array<{ geojson: unknown }>>`
    SELECT ST_AsGeoJSON(ST_Simplify(geom::geometry, 0.005))::jsonb AS geojson
    FROM user_ridden_segments
    WHERE user_id = ${userId}::uuid
    LIMIT 20000
  `;
  const territories = await prisma.$queryRaw<Array<{ geojson: unknown }>>`
    SELECT ST_AsGeoJSON(ST_Simplify(d.geom::geometry, 0.01))::jsonb AS geojson
    FROM user_claimed_districts cd
    JOIN indian_districts d ON d.id = cd.district_id
    WHERE cd.user_id = ${userId}::uuid
  `;
  return {
    type: 'FeatureCollection',
    features: [
      ...territories.map((t) => ({
        type: 'Feature' as const,
        geometry: t.geojson,
        properties: { kind: 'district' },
      })),
      ...segments.map((s) => ({
        type: 'Feature' as const,
        geometry: s.geojson,
        properties: { kind: 'segment' },
      })),
    ],
  };
}
