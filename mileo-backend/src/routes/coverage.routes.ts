import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, getUserId } from '@/middleware/auth';
import { asyncHandler } from '@/middleware/async-handler';
import {
  computeScore,
  coverageByDistrict,
  coverageByState,
  percentileInState,
} from '@/services/coverage.service';
import { getCoverageStats } from '@/services/stats.service';
import { prisma } from '@/config/prisma';

export const coverageRouter = Router();
coverageRouter.use(requireAuth);

coverageRouter.get(
  '/score',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const score = await computeScore(userId);
    const profile = await prisma.profile.findUnique({
      where: { id: userId },
      select: { homeStateId: true },
    });
    const percentile = profile?.homeStateId
      ? await percentileInState(userId, profile.homeStateId)
      : null;
    res.json({
      data: {
        total_score: score.totalScore,
        components: {
          road_kilometers: Math.round(score.totalRoadMeters / 1000),
          territory_bonus: score.territoryBonus,
          depth_bonus: score.depthBonus,
          consistency_multiplier_active: score.consistencyActive,
        },
        percentile_in_state: percentile,
      },
      error: null,
    });
  }),
);

coverageRouter.get(
  '/by-state',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    res.json({ data: await coverageByState(userId), error: null });
  }),
);

coverageRouter.get(
  '/by-district',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const q = z.object({ state_id: z.coerce.number().int().positive() }).parse(req.query);
    res.json({ data: await coverageByDistrict(userId, q.state_id), error: null });
  }),
);

coverageRouter.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    res.json({ data: await getCoverageStats(userId), error: null });
  }),
);
