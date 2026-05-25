import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import exifr from 'exifr';
import { requireAuth, getUserId } from '@/middleware/auth';
import { asyncHandler } from '@/middleware/async-handler';
import { ApiError } from '@/middleware/error-handler';
import {
  attachPhotosToRide,
  bulkMatchAcrossRides,
  deletePhoto,
  type IncomingPhoto,
} from '@/services/photo.service';
import { photoMetadataSchema } from '@/validators/ride.validators';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024, files: 20 },
});

// Two separate sub-routers because the spec mixes paths:
//   /rides/:rideId/photos     (lives under ridesRouter mount)
//   /photos/match-bulk        (lives under photosRouter mount)
// Both require auth, applied per-route to avoid bleeding into other paths
// when mounted at non-distinct prefixes.
export const ridePhotosRouter = Router({ mergeParams: true });
export const photosRouter = Router();

const metadataArrayField = z.string().transform((s, ctx) => {
  try {
    return z.array(photoMetadataSchema).parse(JSON.parse(s));
  } catch {
    ctx.addIssue({ code: 'custom', message: 'Invalid metadata JSON' });
    return z.NEVER;
  }
});

async function buildIncomingPhotos(
  files: Express.Multer.File[],
  metadataRaw: string | undefined,
): Promise<IncomingPhoto[]> {
  if (!files.length) throw new ApiError('NO_FILES', 'At least one file required', 400);
  let metas: z.infer<typeof photoMetadataSchema>[] = [];
  if (metadataRaw) {
    metas = metadataArrayField.parse(metadataRaw);
  }
  const out: IncomingPhoto[] = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i]!;
    let meta = metas[i];
    if (!meta) {
      const exif = (await exifr.parse(file.buffer, { gps: true }).catch(() => null)) as
        | { latitude?: number; longitude?: number; DateTimeOriginal?: Date; ImageWidth?: number; ImageHeight?: number }
        | null;
      if (!exif?.latitude || !exif.longitude || !exif.DateTimeOriginal) {
        throw new ApiError('PHOTO_MISSING_METADATA', `File ${i} missing GPS or time metadata`, 400);
      }
      meta = {
        taken_at: exif.DateTimeOriginal.toISOString(),
        lat: exif.latitude,
        lng: exif.longitude,
        width: exif.ImageWidth ?? 0,
        height: exif.ImageHeight ?? 0,
      };
    }
    out.push({ buffer: file.buffer, metadata: meta, mimeType: file.mimetype });
  }
  return out;
}

// Mounted at /rides/:rideId/photos via ridesRouter.
ridePhotosRouter.post(
  '/',
  requireAuth,
  upload.array('files'),
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const photos = await buildIncomingPhotos(files, req.body?.metadata);
    const result = await attachPhotosToRide(userId, String(req.params.rideId), photos);
    res.status(201).json({ data: result, error: null });
  }),
);

ridePhotosRouter.delete(
  '/:photoId',
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    await deletePhoto(userId, String(req.params.photoId));
    res.json({ data: { deleted: true }, error: null });
  }),
);

// Mounted at /photos via apiRouter.
photosRouter.post(
  '/match-bulk',
  requireAuth,
  upload.array('files'),
  asyncHandler(async (req, res) => {
    const userId = getUserId(req);
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const photos = await buildIncomingPhotos(files, req.body?.metadata);
    const result = await bulkMatchAcrossRides(userId, photos);
    res.status(201).json({ data: result, error: null });
  }),
);
