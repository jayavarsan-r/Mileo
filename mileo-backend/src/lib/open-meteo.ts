import axios from 'axios';

// Open-Meteo Historical Weather API — free, no API key.
// Docs: https://open-meteo.com/en/docs/historical-weather-api

const BASE = 'https://archive-api.open-meteo.com/v1/archive';

interface HistoricalResponse {
  hourly?: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    wind_speed_10m: number[];
  };
}

export interface WeatherSnapshot {
  temp_c: number;
  condition: string;
  wind_kmh: number;
}

export async function fetchHistoricalWeather(
  lat: number,
  lng: number,
  whenIso: string,
): Promise<WeatherSnapshot | null> {
  const date = whenIso.slice(0, 10);
  const res = await axios.get<HistoricalResponse>(BASE, {
    params: {
      latitude: lat,
      longitude: lng,
      start_date: date,
      end_date: date,
      hourly: 'temperature_2m,weather_code,wind_speed_10m',
      timezone: 'UTC',
    },
    timeout: 10_000,
  });
  const h = res.data.hourly;
  if (!h?.time?.length) return null;

  const target = new Date(whenIso).getTime();
  let bestIdx = 0;
  let bestDiff = Infinity;
  for (let i = 0; i < h.time.length; i += 1) {
    const diff = Math.abs(new Date(`${h.time[i]}Z`).getTime() - target);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return {
    temp_c: h.temperature_2m[bestIdx] ?? 0,
    condition: weatherCodeToLabel(h.weather_code[bestIdx] ?? 0),
    wind_kmh: h.wind_speed_10m[bestIdx] ?? 0,
  };
}

// WMO weather interpretation codes.
function weatherCodeToLabel(code: number): string {
  if (code === 0) return 'clear';
  if (code <= 3) return 'partly_cloudy';
  if (code <= 49) return 'fog';
  if (code <= 59) return 'drizzle';
  if (code <= 69) return 'rain';
  if (code <= 79) return 'snow';
  if (code <= 84) return 'showers';
  if (code <= 99) return 'thunderstorm';
  return 'unknown';
}
