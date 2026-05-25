import { Router } from 'express';
import { prisma } from '@/config/prisma';
import { isQueueHealthy } from '@/jobs';
import { ridesRouter } from './rides.routes';
import { photosRouter } from './photos.routes';
import { mapRouter } from './map.routes';
import { coverageRouter } from './coverage.routes';
import { profileRouter } from './profile.routes';
import { stravaRouter } from './strava.routes';
import { importRouter } from './import.routes';
import { feedRouter } from './feed.routes';
import { authRouter } from './auth.routes';
import { exploreRouter } from './explore.routes';
import { reelsRouter } from './reels.routes';
import { statsRouter } from './stats.routes';
import { asyncHandler } from '@/middleware/async-handler';

export const apiRouter = Router();

apiRouter.get(
  '/health',
  asyncHandler(async (_req, res) => {
    let db: 'connected' | 'error' = 'error';
    try {
      await prisma.$queryRaw`SELECT 1`;
      db = 'connected';
    } catch {
      db = 'error';
    }
    const queue = (await isQueueHealthy()) ? 'running' : 'down';
    res.json({ status: 'ok', db, queue });
  }),
);

apiRouter.use('/auth', authRouter);
apiRouter.use('/rides', ridesRouter);
apiRouter.use('/photos', photosRouter);
apiRouter.use('/map', mapRouter);
apiRouter.use('/coverage', coverageRouter);
apiRouter.use('/profile', profileRouter);
apiRouter.use('/strava', stravaRouter);
apiRouter.use('/import', importRouter);
apiRouter.use('/feed', feedRouter);
apiRouter.use('/explore', exploreRouter);
apiRouter.use('/reels', reelsRouter);
apiRouter.use('/stats', statsRouter);
