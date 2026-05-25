import { logger } from '@/config/logger';
import { enrichRideWeather } from '@/services/weather.service';

export async function enrichWeatherJob(data: { rideId: string }): Promise<void> {
  logger.debug({ rideId: data.rideId }, 'enrich-weather start');
  await enrichRideWeather(data.rideId);
}
