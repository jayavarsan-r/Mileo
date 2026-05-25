import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, getUserId } from '@/middleware/auth';
import { asyncHandler } from '@/middleware/async-handler';
import { profileThumbnail, segmentsInBbox, territoriesInBbox } from '@/services/map.service';

export const mapRouter = Router();
mapRouter.use(requireAuth);

const bboxSchema = z.object({
  bbox: z.string(),
  zoom: z.coerce.number().int().min(0).max(22).default(10),
  level: z.enum(['district', 'state', 'both']).default('both'),
});

function parseBbox(raw: string) {
  const parts = raw.split(',').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    throw new Error('Bad bbox; expected minLng,minLat,maxLng,maxLat');
  }
  const [minLng, minLat, maxLng, maxLat] = parts as [number, number, number, number];
  return { minLng, minLat, maxLng, maxLat };
}

mapRouter.get(
  '/segments',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const q = bboxSchema.parse(req.query);
    const fc = await segmentsInBbox(userId, parseBbox(q.bbox), q.zoom);
    res.json({ data: fc, error: null });
  }),
);

mapRouter.get(
  '/territories',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const q = bboxSchema.parse(req.query);
    const fc = await territoriesInBbox(userId, parseBbox(q.bbox), q.level);
    res.json({ data: fc, error: null });
  }),
);

mapRouter.get(
  '/profile-thumbnail',
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const fc = await profileThumbnail(userId);
    res.json({ data: fc, error: null });
  }),
);
