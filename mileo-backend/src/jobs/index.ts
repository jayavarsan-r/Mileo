import PgBoss from 'pg-boss';
import { env } from '@/config/env';
import { logger } from '@/config/logger';
import { processRideJob } from './process-ride.job';
import { stravaSyncJob } from './strava-sync.job';
import { enrichWeatherJob } from './enrich-weather.job';
import { rebuildStatsJob } from './rebuild-stats.job';

export const QUEUES = {
  PROCESS_RIDE: 'process-ride',
  STRAVA_SYNC: 'strava-sync',
  ENRICH_WEATHER: 'enrich-weather',
  REBUILD_STATS: 'rebuild-stats',
} as const;

export type QueueName = (typeof QUEUES)[keyof typeof QUEUES];

let boss: PgBoss | null = null;

export async function startQueue(): Promise<PgBoss> {
  if (boss) return boss;
  boss = new PgBoss({
    connectionString: env.DATABASE_URL,
    application_name: 'roadclaim',
    retryLimit: 3,
    retryDelay: 30,
    retryBackoff: true,
  });

  boss.on('error', (err) => logger.error({ err }, 'pg-boss error'));

  await boss.start();

  // pg-boss v10: every queue must be created explicitly before sending/working.
  for (const q of Object.values(QUEUES)) {
    await boss.createQueue(q);
  }

  await boss.work(QUEUES.PROCESS_RIDE, { batchSize: 5 }, async (jobs) => {
    for (const job of jobs) await processRideJob(job.data as { rideId: string });
  });
  await boss.work(QUEUES.STRAVA_SYNC, { batchSize: 2 }, async (jobs) => {
    for (const job of jobs) await stravaSyncJob(job.data as { userId: string });
  });
  await boss.work(QUEUES.ENRICH_WEATHER, { batchSize: 3 }, async (jobs) => {
    for (const job of jobs) await enrichWeatherJob(job.data as { rideId: string });
  });
  await boss.work(QUEUES.REBUILD_STATS, { batchSize: 2 }, async (jobs) => {
    for (const job of jobs) await rebuildStatsJob(job.data as { userId: string });
  });

  logger.info('pg-boss workers started');
  return boss;
}

export async function enqueue(
  name: QueueName | string,
  data: Record<string, unknown>,
  opts: { singletonKey?: string; retryLimit?: number } = {},
): Promise<void> {
  if (!boss) {
    logger.warn({ name }, 'enqueue called before queue start; ignoring');
    return;
  }
  await boss.send(name, data, opts);
}

export async function stopQueue(): Promise<void> {
  if (boss) {
    await boss.stop({ graceful: true });
    boss = null;
  }
}

export async function isQueueHealthy(): Promise<boolean> {
  return boss !== null;
}
