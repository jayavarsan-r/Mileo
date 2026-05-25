import * as Sentry from '@sentry/node';
import { logger } from '@/config/logger';
import { runSync } from '@/services/strava.service';

export async function stravaSyncJob(data: { userId: string }): Promise<void> {
  logger.info({ userId: data.userId }, 'strava-sync start');
  try {
    await runSync(data.userId);
    logger.info({ userId: data.userId }, 'strava-sync done');
  } catch (err) {
    logger.error({ err, userId: data.userId }, 'strava-sync failed');
    Sentry.captureException(err, { tags: { job: 'strava-sync', userId: data.userId } });
    throw err;
  }
}
