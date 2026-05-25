import pino from 'pino';
import { env } from './env';

export const logger = pino({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  redact: {
    paths: ['req.headers.authorization', '*.access_token', '*.refresh_token', '*.password'],
    censor: '[REDACTED]',
  },
  base: undefined,
});
