import { Router } from 'express';
import { requireAuth, getUserId } from '@/middleware/auth';
import { stravaLimiter } from '@/middleware/rate-limit';
import { asyncHandler } from '@/middleware/async-handler';
import { stravaConnectSchema } from '@/validators/ride.validators';
import {
  connect,
  disconnect,
  getAuthUrl,
  getSyncStatus,
} from '@/services/strava.service';
import { enqueue, QUEUES } from '@/jobs';

export const stravaRouter = Router();
stravaRouter.use(requireAuth);
stravaRouter.use(stravaLimiter);

stravaRouter.get(
  '/auth-url',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    res.json({ data: getAuthUrl(userId), error: null });
  }),
);

stravaRouter.post(
  '/connect',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const body = stravaConnectSchema.parse(req.body);
    const out = await connect(userId, body.code, body.state);
    res.status(201).json({ data: { connected: true, ...out }, error: null });
  }),
);

stravaRouter.post(
  '/sync',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    await enqueue(QUEUES.STRAVA_SYNC, { userId });
    res.status(202).json({ data: { queued: true }, error: null });
  }),
);

stravaRouter.get(
  '/sync-status',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    res.json({ data: await getSyncStatus(userId), error: null });
  }),
);

stravaRouter.delete(
  '/disconnect',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    await disconnect(userId);
    res.json({ data: { disconnected: true }, error: null });
  }),
);
