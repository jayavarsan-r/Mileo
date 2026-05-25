import pinoHttp from 'pino-http';
import { logger } from '@/config/logger';

export const requestLogger = pinoHttp({
  logger,
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },
  serializers: {
    req(req) {
      return {
        method: req.method,
        url: req.url,
        userId: (req.raw as { user?: { id?: string } }).user?.id,
      };
    },
    res(res) {
      return { status: res.statusCode };
    },
  },
});
