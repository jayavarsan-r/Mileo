import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, getUserId } from '@/middleware/auth';
import { asyncHandler } from '@/middleware/async-handler';
import {
  getRouteDetail,
  listRoutes,
  microExploration,
  nearbyPlaces,
} from '@/services/explore.service';

export const exploreRouter = Router();
exploreRouter.use(requireAuth);

exploreRouter.get(
  '/routes',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    res.json({ data: await listRoutes(userId), error: null });
  }),
);

exploreRouter.get(
  '/routes/:id',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    res.json({ data: await getRouteDetail(userId, String(req.params.id)), error: null });
  }),
);

exploreRouter.get(
  '/places',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const q = z
      .object({
        lat: z.coerce.number().gte(-90).lte(90),
        lng: z.coerce.number().gte(-180).lte(180),
        radius_km: z.coerce.number().positive().max(500).default(50),
      })
      .parse(req.query);
    res.json({ data: await nearbyPlaces(userId, q.lat, q.lng, q.radius_km), error: null });
  }),
);

exploreRouter.get(
  '/micro',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const q = z
      .object({ district_id: z.coerce.number().int().positive().optional() })
      .parse(req.query);
    res.json({ data: await microExploration(userId, q.district_id), error: null });
  }),
);
