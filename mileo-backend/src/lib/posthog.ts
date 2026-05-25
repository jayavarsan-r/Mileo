import { PostHog } from 'posthog-node';
import { env } from '@/config/env';
import { logger } from '@/config/logger';

let client: PostHog | null = null;

if (env.POSTHOG_API_KEY) {
  client = new PostHog(env.POSTHOG_API_KEY, { host: env.POSTHOG_HOST });
}

export function captureEvent(
  distinctId: string,
  event: string,
  properties?: Record<string, unknown>,
): void {
  if (!client) return;
  try {
    client.capture({ distinctId, event, properties });
  } catch (err) {
    logger.warn({ err }, 'PostHog capture failed');
  }
}

export async function shutdownPostHog(): Promise<void> {
  if (client) await client.shutdown();
}
