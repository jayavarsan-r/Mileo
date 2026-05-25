import crypto from 'node:crypto';
import sharp from 'sharp';
import { prisma } from '@/config/prisma';
import { supabaseAdmin, PHOTO_BUCKET } from '@/config/supabase';
import { ApiError } from '@/middleware/error-handler';

const TIME_WINDOW_MS = 5 * 60 * 1000; // ±5 minutes around ride
const PROXIMITY_METERS = 200;
const THUMB_WIDTH = 400;

export interface IncomingPhoto {
  buffer: Buffer;
  metadata: { taken_at: string; lat: number; lng: number; width: number; height: number };
  mimeType: string;
}

export interface AttachResult {
  matched: number;
  unmatched: number;
  errors: Array<{ index: number; reason: string }>;
  photos: Array<{ id: string; storage_path: string; thumb_path: string }>;
}

export async function attachPhotosToRide(
  userId: string,
  rideId: string,
  photos: IncomingPhoto[],
): Promise<AttachResult> {
  const ride = await prisma.ride.findFirst({
    where: { id: rideId, userId, deletedAt: null },
    select: { id: true, startedAt: true, endedAt: true },
  });
  if (!ride) throw new ApiError('RIDE_NOT_FOUND', 'Ride not found', 404);

  const result: AttachResult = { matched: 0, unmatched: 0, errors: [], photos: [] };

  for (let i = 0; i < photos.length; i += 1) {
    const p = photos[i]!;
    try {
      const taken = new Date(p.metadata.taken_at).getTime();
      const inWindow =
        taken >= ride.startedAt.getTime() - TIME_WINDOW_MS &&
        taken <= ride.endedAt.getTime() + TIME_WINDOW_MS;
      if (!inWindow) {
        result.unmatched += 1;
        result.errors.push({ index: i, reason: 'OUT_OF_TIME_WINDOW' });
        continue;
      }
      const proximityRows = await prisma.$queryRaw<
        Array<{ near: boolean; seq: number }>
      >`
        SELECT
          ST_DWithin(
            track_simplified,
            ST_GeogFromText(${`SRID=4326;POINT(${p.metadata.lng} ${p.metadata.lat})`}),
            ${PROXIMITY_METERS}
          ) AS near,
          ROUND(
            ST_LineLocatePoint(
              track_simplified::geometry,
              ST_SetSRID(ST_MakePoint(${p.metadata.lng}, ${p.metadata.lat}), 4326)
            ) * 1000
          )::int AS seq
        FROM rides WHERE id = ${rideId}::uuid
      `;
      const proximity = proximityRows[0];
      if (!proximity?.near) {
        result.unmatched += 1;
        result.errors.push({ index: i, reason: 'OUT_OF_PROXIMITY' });
        continue;
      }

      const id = crypto.randomUUID();
      const storagePath = `${userId}/${rideId}/${id}.jpg`;
      const thumbPath = `${userId}/${rideId}/thumb_${id}.jpg`;

      const fullJpeg = await sharp(p.buffer).rotate().jpeg({ quality: 85 }).toBuffer();
      const thumbJpeg = await sharp(p.buffer)
        .rotate()
        .resize({ width: THUMB_WIDTH })
        .jpeg({ quality: 70 })
        .toBuffer();

      const up1 = await supabaseAdmin.storage
        .from(PHOTO_BUCKET)
        .upload(storagePath, fullJpeg, { contentType: 'image/jpeg', upsert: false });
      if (up1.error) throw new Error(up1.error.message);
      const up2 = await supabaseAdmin.storage
        .from(PHOTO_BUCKET)
        .upload(thumbPath, thumbJpeg, { contentType: 'image/jpeg', upsert: false });
      if (up2.error) throw new Error(up2.error.message);

      await prisma.$executeRaw`
        INSERT INTO ride_photos (
          id, ride_id, user_id, storage_path, thumb_path, taken_at, location,
          sequence_index, width, height, created_at
        ) VALUES (
          ${id}::uuid, ${rideId}::uuid, ${userId}::uuid,
          ${storagePath}, ${thumbPath}, ${new Date(p.metadata.taken_at)},
          ST_GeogFromText(${`SRID=4326;POINT(${p.metadata.lng} ${p.metadata.lat})`}),
          ${proximity.seq}, ${p.metadata.width}, ${p.metadata.height}, now()
        )
      `;
      result.matched += 1;
      result.photos.push({ id, storage_path: storagePath, thumb_path: thumbPath });
    } catch (err) {
      result.unmatched += 1;
      result.errors.push({ index: i, reason: err instanceof Error ? err.message : 'UNKNOWN' });
    }
  }

  return result;
}

export async function deletePhoto(userId: string, photoId: string): Promise<void> {
  const photo = await prisma.ridePhoto.findFirst({
    where: { id: photoId, userId },
    select: { id: true, storagePath: true, thumbPath: true },
  });
  if (!photo) throw new ApiError('PHOTO_NOT_FOUND', 'Photo not found', 404);

  const paths = [photo.storagePath];
  if (photo.thumbPath) paths.push(photo.thumbPath);
  await supabaseAdmin.storage.from(PHOTO_BUCKET).remove(paths);
  await prisma.ridePhoto.delete({ where: { id: photoId } });
}

/** Match a batch of photos against ALL user's rides (not tied to a single ride). */
export async function bulkMatchAcrossRides(
  userId: string,
  photos: IncomingPhoto[],
): Promise<AttachResult> {
  const result: AttachResult = { matched: 0, unmatched: 0, errors: [], photos: [] };
  for (let i = 0; i < photos.length; i += 1) {
    const p = photos[i]!;
    const rows = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM rides
      WHERE user_id = ${userId}::uuid
        AND deleted_at IS NULL
        AND ${new Date(p.metadata.taken_at)} BETWEEN started_at - interval '5 minutes' AND ended_at + interval '5 minutes'
        AND ST_DWithin(
          track_simplified,
          ST_GeogFromText(${`SRID=4326;POINT(${p.metadata.lng} ${p.metadata.lat})`}),
          ${PROXIMITY_METERS}
        )
      ORDER BY started_at DESC
      LIMIT 1
    `;
    const rideId = rows[0]?.id;
    if (!rideId) {
      result.unmatched += 1;
      result.errors.push({ index: i, reason: 'NO_MATCHING_RIDE' });
      continue;
    }
    const sub = await attachPhotosToRide(userId, rideId, [p]);
    result.matched += sub.matched;
    result.unmatched += sub.unmatched;
    result.errors.push(...sub.errors.map((e) => ({ index: i, reason: e.reason })));
    result.photos.push(...sub.photos);
  }
  return result;
}
