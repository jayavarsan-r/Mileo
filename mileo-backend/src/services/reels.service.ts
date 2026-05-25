import { randomBytes } from 'node:crypto';
import { prisma } from '@/config/prisma';
import { ApiError } from '@/middleware/error-handler';

interface ReelCard {
  id: string;
  ride_id: string;
  title: string;
  date_label: string;
  stats: { km: number; days: number; places: number; districts: number };
  status: 'live' | 'completed' | 'planned';
  thumbnail_url: string | null;
  created_at: Date;
}

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
}

function daysBetween(start: Date, end: Date): number {
  return Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
}

export async function listReels(userId: string): Promise<ReelCard[]> {
  const rows = await prisma.$queryRaw<
    Array<{
      id: string;
      ride_id: string;
      title: string;
      date_label: string;
      status: string;
      thumbnail_url: string | null;
      created_at: Date;
      km: string;
      days: number;
      places: number;
      districts: number;
    }>
  >`
    SELECT
      r.id, r.ride_id, r.title, r.date_label, r.status, r.thumbnail_url, r.created_at,
      (rd.distance_meters / 1000)::text AS km,
      GREATEST(1, EXTRACT(epoch FROM (rd.ended_at - rd.started_at)) / 86400)::int AS days,
      (SELECT COUNT(*)::int FROM ride_photos WHERE ride_id = rd.id) AS places,
      (SELECT COUNT(*)::int FROM user_claimed_districts WHERE first_ride_id = rd.id) AS districts
    FROM reels r
    JOIN rides rd ON rd.id = r.ride_id
    WHERE r.user_id = ${userId}::uuid AND rd.deleted_at IS NULL
    ORDER BY r.created_at DESC
  `;
  return rows.map((r) => ({
    id: r.id,
    ride_id: r.ride_id,
    title: r.title,
    date_label: r.date_label,
    stats: {
      km: Math.round(Number(r.km) * 10) / 10,
      days: r.days,
      places: r.places,
      districts: r.districts,
    },
    status: (['live', 'completed', 'planned'].includes(r.status) ? r.status : 'completed') as ReelCard['status'],
    thumbnail_url: r.thumbnail_url,
    created_at: r.created_at,
  }));
}

export async function getReel(userId: string, reelId: string) {
  const reel = await prisma.reel.findFirst({ where: { id: reelId, userId } });
  if (!reel) throw new ApiError('REEL_NOT_FOUND', 'Reel not found', 404);

  const photos = await prisma.ridePhoto.findMany({
    where: { rideId: reel.rideId },
    orderBy: { sequenceIndex: 'asc' },
  });

  const ride = await prisma.ride.findUnique({ where: { id: reel.rideId } });
  if (!ride) throw new ApiError('RIDE_NOT_FOUND', 'Associated ride missing', 404);

  const districts = await prisma.userClaimedDistrict.findMany({
    where: { firstRideId: reel.rideId },
    include: { district: { select: { name: true } } },
  });

  return {
    id: reel.id,
    ride_id: reel.rideId,
    title: reel.title,
    date_label: reel.dateLabel,
    status: reel.status,
    thumbnail_url: reel.thumbnailUrl,
    route_summary: reel.routeSummary ?? '',
    share_url: `/reels/share/${reel.shareToken}`,
    stats: {
      km: Math.round((Number(ride.distanceMeters) / 1000) * 10) / 10,
      days: daysBetween(ride.startedAt, ride.endedAt),
      places: photos.length,
      districts: districts.length,
    },
    photos: photos.map((p) => ({
      url: p.storagePath,
      thumbnail_url: p.thumbPath ?? p.storagePath,
      taken_at: p.takenAt,
    })),
    created_at: reel.createdAt,
  };
}

/**
 * Create a reel for a ride. Idempotent — upserts on ride_id.
 * Title = first claimed territory name, fallback to ride date.
 */
export async function generateReel(userId: string, rideId: string) {
  const ride = await prisma.ride.findFirst({ where: { id: rideId, userId } });
  if (!ride) throw new ApiError('RIDE_NOT_FOUND', 'Ride not found', 404);

  const existing = await prisma.reel.findUnique({ where: { rideId } });
  if (existing) return { reel_id: existing.id, status: 'ready' as const };

  const firstClaim = await prisma.userClaimedDistrict.findFirst({
    where: { firstRideId: rideId },
    include: { district: { select: { name: true } } },
  });
  const stateClaim = await prisma.userClaimedState.findFirst({
    where: { firstRideId: rideId },
    include: { state: { select: { name: true } } },
  });

  const title =
    stateClaim?.state.name ?? firstClaim?.district.name ?? `Ride on ${formatDate(ride.startedAt)}`;

  // Build a "Chennai → Pondicherry" route summary from iconic places nearest start/end.
  let routeSummary = '';
  try {
    const ends = await prisma.$queryRaw<Array<{ start_place: string | null; end_place: string | null }>>`
      WITH r AS (
        SELECT ST_StartPoint(track_geom::geometry)::geography AS sp,
               ST_EndPoint(track_geom::geometry)::geography   AS ep
        FROM rides WHERE id = ${rideId}::uuid AND track_geom IS NOT NULL
      )
      SELECT
        (SELECT p.name FROM iconic_places p, r
         WHERE ST_DWithin(p.location, r.sp, 30000)
         ORDER BY ST_Distance(p.location, r.sp) ASC LIMIT 1) AS start_place,
        (SELECT p.name FROM iconic_places p, r
         WHERE ST_DWithin(p.location, r.ep, 30000)
         ORDER BY ST_Distance(p.location, r.ep) ASC LIMIT 1) AS end_place
    `;
    const s = ends[0];
    if (s?.start_place && s.end_place && s.start_place !== s.end_place) {
      routeSummary = `${s.start_place} → ${s.end_place}`;
    } else if (s?.start_place) {
      routeSummary = s.start_place;
    }
  } catch {
    // Falls back to empty route summary on PostGIS error.
  }

  const shareToken = randomBytes(8).toString('hex');
  const created = await prisma.reel.create({
    data: {
      userId,
      rideId,
      title,
      dateLabel: formatDate(ride.startedAt),
      status: 'completed',
      routeSummary,
      shareToken,
    },
  });
  return { reel_id: created.id, status: 'ready' as const };
}
