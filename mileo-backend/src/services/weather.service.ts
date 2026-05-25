import { prisma } from '@/config/prisma';
import { fetchHistoricalWeather } from '@/lib/open-meteo';
import { logger } from '@/config/logger';

export async function enrichRideWeather(rideId: string): Promise<void> {
  const rows = await prisma.$queryRaw<
    Array<{ lng: number; lat: number; started_at: Date }>
  >`
    SELECT ST_X(ST_StartPoint(track_geom::geometry)) AS lng,
           ST_Y(ST_StartPoint(track_geom::geometry)) AS lat,
           started_at
    FROM rides WHERE id = ${rideId}::uuid
  `;
  const row = rows[0];
  if (!row) return;
  try {
    const w = await fetchHistoricalWeather(row.lat, row.lng, row.started_at.toISOString());
    if (!w) return;
    await prisma.ride.update({
      where: { id: rideId },
      data: { weather: w as unknown as object },
    });
  } catch (err) {
    logger.warn({ err, rideId }, 'Weather enrichment failed');
  }
}
