import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '@/config/env';
import { ApiError } from './error-handler';

interface SupabaseJwtPayload {
  sub: string;
  email?: string;
  role?: string;
  exp?: number;
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new ApiError('AUTH_REQUIRED', 'Authentication required', 401));
  }
  const token = header.slice('Bearer '.length).trim();
  try {
    const payload = jwt.verify(token, env.SUPABASE_JWT_SECRET, {
      algorithms: ['HS256'],
    }) as SupabaseJwtPayload;
    if (!payload.sub) {
      return next(new ApiError('AUTH_INVALID', 'Invalid token', 401));
    }
    req.user = { id: payload.sub, ...(payload.email !== undefined ? { email: payload.email } : {}) };
    return next();
  } catch {
    return next(new ApiError('AUTH_INVALID', 'Invalid or expired token', 401));
  }
}

export function getUserId(req: Request): string {
  if (!req.user?.id) throw new ApiError('AUTH_REQUIRED', 'Authentication required', 401);
  return req.user.id;
}
