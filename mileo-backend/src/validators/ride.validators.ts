import { z } from 'zod';

const vehicleType = z.enum(['motorcycle', 'bicycle', 'ebike', 'other']);

export const trackCoordSchema = z
  .tuple([z.number(), z.number()])
  .rest(z.number())
  .transform((arr) => arr as [number, number, number?, number?]);

export const createRideSchema = z.object({
  source: z.enum(['native', 'strava', 'gpx']).default('native'),
  external_id: z.string().optional(),
  started_at: z.string().datetime(),
  ended_at: z.string().datetime(),
  vehicle_type: vehicleType,
  track: z.object({
    type: z.literal('LineString'),
    coordinates: z.array(trackCoordSchema).min(10, 'Track must have at least 10 points'),
  }),
  client_stats: z
    .object({
      distance_meters: z.number().positive().optional(),
      max_speed_kmh: z.number().nonnegative().optional(),
      elevation_gain_m: z.number().nonnegative().optional(),
    })
    .optional(),
});

export type CreateRideInput = z.infer<typeof createRideSchema>;

export const ridesListQuery = z.object({
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const bboxQuery = z
  .object({
    bbox: z.string().regex(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?,-?\d+(\.\d+)?,-?\d+(\.\d+)?$/u),
    zoom: z.coerce.number().int().min(0).max(22).default(10),
    level: z.enum(['district', 'state', 'both']).default('both'),
  })
  .partial({ zoom: true, level: true });

export const photoMetadataSchema = z.object({
  taken_at: z.string().datetime(),
  lat: z.number().gte(-90).lte(90),
  lng: z.number().gte(-180).lte(180),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const updateProfileSchema = z.object({
  display_name: z.string().min(1).max(60).optional(),
  bio: z.string().max(280).optional(),
  home_city: z.string().max(60).optional(),
  home_state_id: z.number().int().positive().optional(),
  conquest_color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/u)
    .optional(),
  vehicle_types: z.array(vehicleType).optional(),
  avatar_url: z.string().url().optional(),
});

export const stravaConnectSchema = z.object({
  code: z.string().min(1),
  state: z.string().min(1),
});
