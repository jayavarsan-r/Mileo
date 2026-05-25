import axios from 'axios';
import crypto from 'node:crypto';
import { env } from '@/config/env';

const AUTH_BASE = 'https://www.strava.com/oauth';
const API_BASE = 'https://www.strava.com/api/v3';

export const STRAVA_RIDE_TYPES = new Set([
  'Ride',
  'VirtualRide',
  'MountainBikeRide',
  'GravelRide',
  'EBikeRide',
  'EMountainBikeRide',
  'Velomobile',
  'Motorbike',
]);

export interface StravaTokenSet {
  access_token: string;
  refresh_token: string;
  expires_at: number; // unix seconds
  athlete?: { id: number };
}

export interface StravaActivitySummary {
  id: number;
  type: string;
  sport_type?: string;
  start_date: string;
  elapsed_time: number;
  moving_time: number;
  distance: number;
  total_elevation_gain: number;
  average_speed: number;
  max_speed: number;
  name: string;
}

export interface StravaStreams {
  latlng?: { data: Array<[number, number]> };
  altitude?: { data: number[] };
  time?: { data: number[] };
}

export function buildAuthUrl(userId: string): { url: string; state: string } {
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = `${userId}.${nonce}`;
  const sig = crypto
    .createHmac('sha256', env.STRAVA_OAUTH_STATE_SECRET)
    .update(payload)
    .digest('hex');
  const state = `${payload}.${sig}`;
  const url = new URL(`${AUTH_BASE}/authorize`);
  url.searchParams.set('client_id', env.STRAVA_CLIENT_ID);
  url.searchParams.set('redirect_uri', env.STRAVA_REDIRECT_URI);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('approval_prompt', 'auto');
  url.searchParams.set('scope', 'read,activity:read_all');
  url.searchParams.set('state', state);
  return { url: url.toString(), state };
}

export function verifyState(state: string, expectedUserId: string): boolean {
  const parts = state.split('.');
  if (parts.length !== 3) return false;
  const [userId, nonce, sig] = parts;
  if (userId !== expectedUserId) return false;
  const expected = crypto
    .createHmac('sha256', env.STRAVA_OAUTH_STATE_SECRET)
    .update(`${userId}.${nonce}`)
    .digest('hex');
  const a = Buffer.from(sig!, 'hex');
  const b = Buffer.from(expected, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function exchangeCode(code: string): Promise<StravaTokenSet> {
  const res = await axios.post<StravaTokenSet>(`${AUTH_BASE}/token`, {
    client_id: env.STRAVA_CLIENT_ID,
    client_secret: env.STRAVA_CLIENT_SECRET,
    code,
    grant_type: 'authorization_code',
  });
  return res.data;
}

export async function refreshToken(refresh_token: string): Promise<StravaTokenSet> {
  const res = await axios.post<StravaTokenSet>(`${AUTH_BASE}/token`, {
    client_id: env.STRAVA_CLIENT_ID,
    client_secret: env.STRAVA_CLIENT_SECRET,
    grant_type: 'refresh_token',
    refresh_token,
  });
  return res.data;
}

export async function listActivities(
  accessToken: string,
  opts: { after?: number; page?: number; perPage?: number } = {},
): Promise<StravaActivitySummary[]> {
  const res = await axios.get<StravaActivitySummary[]>(`${API_BASE}/athlete/activities`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    params: {
      after: opts.after,
      page: opts.page ?? 1,
      per_page: opts.perPage ?? 50,
    },
  });
  return res.data;
}

export async function getActivityStreams(
  accessToken: string,
  activityId: number,
): Promise<StravaStreams> {
  const res = await axios.get<Record<string, { data: unknown[]; type: string }>>(
    `${API_BASE}/activities/${activityId}/streams`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { keys: 'latlng,altitude,time', key_by_type: true },
    },
  );
  return res.data as unknown as StravaStreams;
}
