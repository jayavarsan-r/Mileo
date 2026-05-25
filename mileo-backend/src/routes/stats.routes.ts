import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, getUserId } from '@/middleware/auth';
import { asyncHandler } from '@/middleware/async-handler';
import { getYearStats } from '@/services/stats.service';

export const statsRouter = Router();
statsRouter.use(requireAuth);

statsRouter.get(
  '/year',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const q = z
      .object({ year: z.coerce.number().int().min(2000).max(2100).optional() })
      .parse(req.query);
    const year = q.year ?? new Date().getUTCFullYear();
    res.json({ data: await getYearStats(userId, year), error: null });
  }),
);
