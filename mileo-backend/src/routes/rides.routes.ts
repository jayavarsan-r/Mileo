import { Router } from 'express';
import { requireAuth, getUserId } from '@/middleware/auth';
import { rideUploadLimiter } from '@/middleware/rate-limit';
import { asyncHandler } from '@/middleware/async-handler';
import { createRideSchema, ridesListQuery } from '@/validators/ride.validators';
import { createRide, getRide, listRides, softDeleteRide } from '@/services/ride.service';
import { ridePhotosRouter } from './photos.routes';

export const ridesRouter = Router();

ridesRouter.use(requireAuth);
ridesRouter.use('/:rideId/photos', ridePhotosRouter);

ridesRouter.post(
  '/',
  rideUploadLimiter,
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const body = createRideSchema.parse(req.body);
    const ride = await createRide(userId, body);
    res.status(201).json({ data: ride, error: null });
  }),
);

ridesRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const q = ridesListQuery.parse(req.query);
    const rides = await listRides(userId, q);
    const nextCursor = rides.length === q.limit ? rides[rides.length - 1]?.id ?? null : null;
    res.json({ data: { rides, next_cursor: nextCursor }, error: null });
  }),
);

ridesRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const detail = await getRide(userId, String(req.params.id));
    res.json({ data: detail, error: null });
  }),
);

ridesRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    await softDeleteRide(userId, String(req.params.id));
    res.json({ data: { deleted: true }, error: null });
  }),
);
