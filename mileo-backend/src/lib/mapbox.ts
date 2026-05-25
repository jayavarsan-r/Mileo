import axios, { AxiosError } from 'axios';
import { env } from '@/config/env';
import { logger } from '@/config/logger';
import type { Coord2 } from './geo';

// Mapbox Map Matching API client.
// Docs: https://docs.mapbox.com/api/navigation/map-matching/
// Limits: max 100 coordinates per request.

const BASE = 'https://api.mapbox.com/matching/v5/mapbox/driving';
export const MAX_COORDS_PER_REQUEST = 100;

export interface MatchedSegment {
  osmWayId: bigint;
  geometry: { type: 'LineString'; coordinates: Coord2[] };
  roadClass: string | null;
  /** Distance covered by this segment in meters. */
  distance: number;
}

interface MapboxMatchResponse {
  matchings?: Array<{
    geometry: { type: 'LineString'; coordinates: Coord2[] };
    legs: Array<{
      annotation?: {
        nodes?: number[];
        distance?: number[];
      };
      steps?: Array<{
        geometry: { type: 'LineString'; coordinates: Coord2[] };
        distance: number;
        intersections?: Array<{ classes?: string[] }>;
      }>;
    }>;
  }>;
  code: string;
  message?: string;
}

export async function matchChunk(
  coords: ReadonlyArray<Coord2>,
  opts: { radiusMeters?: number; timestampsSec?: number[] } = {},
): Promise<MatchedSegment[]> {
  if (coords.length < 2) return [];
  if (coords.length > MAX_COORDS_PER_REQUEST) {
    throw new Error(`Too many coords (${coords.length}); max ${MAX_COORDS_PER_REQUEST}`);
  }
  const coordStr = coords.map((c) => `${c[0]},${c[1]}`).join(';');
  const radius = opts.radiusMeters ?? 25;
  const radiuses = coords.map(() => radius).join(';');
  const params: Record<string, string> = {
    access_token: env.MAPBOX_ACCESS_TOKEN,
    geometries: 'geojson',
    overview: 'full',
    radiuses,
    steps: 'true',
    annotations: 'nodes,distance',
    tidy: 'true',
  };
  if (opts.timestampsSec && opts.timestampsSec.length === coords.length) {
    params['timestamps'] = opts.timestampsSec.join(';');
  }
  const url = `${BASE}/${coordStr}`;
  try {
    const res = await axios.get<MapboxMatchResponse>(url, { params, timeout: 15_000 });
    if (res.data.code !== 'Ok' || !res.data.matchings?.length) {
      return [];
    }
    const out: MatchedSegment[] = [];
    for (const matching of res.data.matchings) {
      for (const leg of matching.legs) {
        const nodes = leg.annotation?.nodes ?? [];
        const dists = leg.annotation?.distance ?? [];
        const steps = leg.steps ?? [];
        // Use steps for road class + geometry; nodes give OSM way ids.
        for (let i = 0; i < steps.length; i += 1) {
          const step = steps[i]!;
          const classes = step.intersections?.[0]?.classes ?? [];
          const wayIdNode = nodes[i] ?? nodes[0] ?? 0;
          out.push({
            osmWayId: BigInt(wayIdNode),
            geometry: step.geometry,
            roadClass: classes[0] ?? null,
            distance: step.distance,
          });
        }
        // Fallback if no steps but we have a leg distance array
        if (steps.length === 0 && dists.length && nodes.length) {
          for (let i = 0; i < dists.length; i += 1) {
            out.push({
              osmWayId: BigInt(nodes[i] ?? 0),
              geometry: {
                type: 'LineString',
                coordinates: [
                  matching.geometry.coordinates[i] ?? [0, 0],
                  matching.geometry.coordinates[i + 1] ?? [0, 0],
                ],
              },
              roadClass: null,
              distance: dists[i] ?? 0,
            });
          }
        }
      }
    }
    return out;
  } catch (err) {
    const ax = err as AxiosError;
    logger.warn({ status: ax.response?.status, code: ax.code }, 'Mapbox map matching failed');
    if (ax.response?.status === 429) {
      throw new Error('MAPBOX_RATE_LIMITED');
    }
    return [];
  }
}
