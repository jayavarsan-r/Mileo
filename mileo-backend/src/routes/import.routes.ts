import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { requireAuth, getUserId } from '@/middleware/auth';
import { asyncHandler } from '@/middleware/async-handler';
import { ApiError } from '@/middleware/error-handler';
import { importGpxFiles } from '@/services/gpx.service';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024, files: 20 },
});

export const importRouter = Router();
importRouter.use(requireAuth);

importRouter.post(
  '/gpx',
  upload.array('files'),
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    if (!files.length) throw new ApiError('NO_FILES', 'At least one .gpx file required', 400);
    const vehicle = z
      .enum(['motorcycle', 'bicycle', 'ebike', 'other'])
      .default('motorcycle')
      .parse(req.body?.vehicle_type);
    const summary = await importGpxFiles(
      userId,
      files.map((f) => ({ name: f.originalname, buffer: f.buffer })),
      vehicle,
    );
    res.status(201).json({ data: summary, error: null });
  }),
);
