-- Add excitements column to profiles for onboarding personalization.
ALTER TABLE "profiles"
  ADD COLUMN IF NOT EXISTS "excitements" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
