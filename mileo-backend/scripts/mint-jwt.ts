// Mint a Supabase-style JWT for local API testing.
// Usage: npx tsx scripts/mint-jwt.ts <user-uuid>

import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const userId = process.argv[2] ?? '00000000-0000-0000-0000-000000000001';
const secret = process.env.SUPABASE_JWT_SECRET;
if (!secret) {
  console.error('SUPABASE_JWT_SECRET missing from env');
  process.exit(1);
}

const token = jwt.sign(
  { sub: userId, email: `${userId}@local.test`, role: 'authenticated' },
  secret,
  { algorithm: 'HS256', expiresIn: '1h' },
);

console.log(token);
