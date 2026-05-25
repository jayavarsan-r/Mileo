import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, getUserId } from '@/middleware/auth';
import { asyncHandler } from '@/middleware/async-handler';
import { bootstrapProfile, getAuthedProfile } from '@/services/auth.service';

export const authRouter = Router();

const rideTypeEnum = z.enum(['motorcycle', 'bicycle', 'both', 'other']);

const bootstrapSchema = z.object({
  name: z.string().min(2).max(60),
  rideType: rideTypeEnum,
  excitements: z.array(z.string().min(1).max(80)).min(1).max(3),
});

authRouter.post(
  '/bootstrap',
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const body = bootstrapSchema.parse(req.body);
    const email = req.user?.email;
    const profile = await bootstrapProfile(userId, email, body);
    res.json({ data: profile, error: null });
  }),
);

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const email = req.user?.email;
    res.json({ data: await getAuthedProfile(userId, email), error: null });
  }),
);
