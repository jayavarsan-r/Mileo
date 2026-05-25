/// <reference path="./types/express.d.ts" />
import express from 'express';
import cors from 'cors';
import * as Sentry from '@sentry/node';
import { env } from './config/env';
import { logger } from './config/logger';
import { requestLogger } from './middleware/request-logger';
import { defaultLimiter } from './middleware/rate-limit';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { apiRouter } from './routes';
import { startQueue, stopQueue } from './jobs';
import { prisma } from './config/prisma';
import { shutdownPostHog } from './lib/posthog';

if (env.SENTRY_DSN) {
  Sentry.init({
    dsn: env.SENTRY_DSN,
    environment: env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
}

const app = express();

app.set('trust proxy', 1);
app.use(express.json({ limit: '15mb' }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('CORS: origin not allowed'));
    },
    credentials: true,
  }),
);
app.use(requestLogger);
app.use(defaultLimiter);

app.use('/api/v1', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

// ---- bootstrap ----
async function main(): Promise<void> {
  try {
    await prisma.$connect();
    logger.info('Prisma connected');
    await startQueue();
    const server = app.listen(env.PORT, () => {
      logger.info({ port: env.PORT, env: env.NODE_ENV }, 'RoadClaim API listening');
    });

    const shutdown = async (signal: string) => {
      logger.info({ signal }, 'Shutting down');
      server.close();
      await stopQueue();
      await prisma.$disconnect();
      await shutdownPostHog();
      process.exit(0);
    };
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
    process.on('SIGINT', () => void shutdown('SIGINT'));
  } catch (err) {
    logger.error({ err }, 'Failed to start server');
    process.exit(1);
  }
}

if (require.main === module) {
  void main();
}

export { app };
