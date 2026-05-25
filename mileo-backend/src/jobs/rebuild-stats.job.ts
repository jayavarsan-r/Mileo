import { logger } from '@/config/logger';
import { persistStats } from '@/services/coverage.service';

export async function rebuildStatsJob(data: { userId: string }): Promise<void> {
  logger.info({ userId: data.userId }, 'rebuild-stats start');
  await persistStats(data.userId);
}
