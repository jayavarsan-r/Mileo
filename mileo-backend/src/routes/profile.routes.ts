import { Router } from 'express';
import { requireAuth, getUserId } from '@/middleware/auth';
import { asyncHandler } from '@/middleware/async-handler';
import { updateProfileSchema } from '@/validators/ride.validators';
import { getByUsername, getMe, updateMe } from '@/services/profile.service';

export const profileRouter = Router();

profileRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    res.json({ data: await getMe(userId), error: null });
  }),
);

profileRouter.put(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const body = updateProfileSchema.parse(req.body);
    res.json({ data: await updateMe(userId, body), error: null });
  }),
);

// Public — no auth required.
profileRouter.get(
  '/:username',
  asyncHandler(async (req, res) => {
    res.json({ data: await getByUsername(String(req.params.username)), error: null });
  }),
);
