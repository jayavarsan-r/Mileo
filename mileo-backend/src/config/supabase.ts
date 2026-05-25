import { createClient, SupabaseClient } from '@supabase/supabase-js';
import WebSocket from 'ws';
import { env } from './env';

// Node 20 lacks a global WebSocket; supabase-js's realtime client requires
// one at construction time. Provide `ws` here so the import doesn't blow up.
// Realtime itself is unused — we only call Storage from this client.
if (typeof globalThis.WebSocket === 'undefined') {
  (globalThis as unknown as { WebSocket: unknown }).WebSocket = WebSocket;
}

// Service-role client: full read/write, bypasses RLS. Server-side only.
export const supabaseAdmin: SupabaseClient = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: { persistSession: false, autoRefreshToken: false },
  },
);

export const PHOTO_BUCKET = 'ride-photos';
