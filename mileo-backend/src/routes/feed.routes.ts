import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, getUserId } from '@/middleware/auth';
import { asyncHandler } from '@/middleware/async-handler';
import { prisma } from '@/config/prisma';
import { getTicker } from '@/services/feed.service';

export const feedRouter = Router();
feedRouter.use(requireAuth);

feedRouter.get(
  '/ticker',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const q = z
      .object({
        state_id: z.coerce.number().int().positive().optional(),
        limit: z.coerce.number().int().min(1).max(50).default(10),
      })
      .parse(req.query);
    let stateId: number | null = q.state_id ?? null;
    if (stateId === null) {
      const me = await prisma.profile.findUnique({
        where: { id: userId },
        select: { homeStateId: true },
      });
      stateId = me?.homeStateId ?? null;
    }
    res.json({ data: await getTicker(stateId, q.limit), error: null });
  }),
);
