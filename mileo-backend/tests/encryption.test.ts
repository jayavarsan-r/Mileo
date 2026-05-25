import { describe, expect, it, beforeAll } from 'vitest';

beforeAll(() => {
  // 32-byte key in hex required for AES-256-GCM. Other env vars are stubbed
  // so the encryption module can load.
  process.env.NODE_ENV = 'test';
  process.env.PORT = '8080';
  process.env.SUPABASE_URL = 'https://example.supabase.co';
  process.env.SUPABASE_ANON_KEY = 'anon-key-stub-for-tests-only';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key-stub-for-tests-only';
  process.env.SUPABASE_JWT_SECRET = 'jwt-secret-stub-for-tests-only';
  process.env.DATABASE_URL = 'postgresql://stub:stub@localhost:5432/stub';
  process.env.DIRECT_URL = 'postgresql://stub:stub@localhost:5432/stub';
  process.env.MAPBOX_ACCESS_TOKEN = 'pk.stub-mapbox-token-for-tests';
  process.env.STRAVA_CLIENT_ID = '1';
  process.env.STRAVA_CLIENT_SECRET = 'stub';
  process.env.STRAVA_REDIRECT_URI = 'roadclaim://strava';
  process.env.STRAVA_OAUTH_STATE_SECRET = 'a'.repeat(32);
  process.env.ENCRYPTION_KEY = 'a'.repeat(64);
});

describe('encryption round-trip', () => {
  it('encrypts and decrypts a string', async () => {
    const { encrypt, decrypt } = await import('../src/lib/encryption');
    const cipher = encrypt('hello world');
    expect(cipher).not.toBe('hello world');
    expect(cipher.split(':')).toHaveLength(3);
    expect(decrypt(cipher)).toBe('hello world');
  });

  it('produces different ciphertexts for same plaintext (IV randomness)', async () => {
    const { encrypt } = await import('../src/lib/encryption');
    expect(encrypt('same')).not.toBe(encrypt('same'));
  });

  it('rejects tampered ciphertext', async () => {
    const { encrypt, decrypt } = await import('../src/lib/encryption');
    const cipher = encrypt('payload');
    const parts = cipher.split(':');
    const tampered = `${parts[0]}:${parts[1]}:${Buffer.from('xxxx').toString('base64')}`;
    expect(() => decrypt(tampered)).toThrow();
  });
});
