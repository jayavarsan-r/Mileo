import { Router } from 'express';
import { requireAuth, getUserId } from '@/middleware/auth';
import { asyncHandler } from '@/middleware/async-handler';
import { generateReel, getReel, listReels } from '@/services/reels.service';

export const reelsRouter = Router();
reelsRouter.use(requireAuth);

reelsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    res.json({ data: await listReels(userId), error: null });
  }),
);

reelsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    res.json({ data: await getReel(userId, String(req.params.id)), error: null });
  }),
);

reelsRouter.post(
  '/:rideId/generate',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const result = await generateReel(userId, String(req.params.rideId));
    res.status(201).json({ data: result, error: null });
  }),
);
