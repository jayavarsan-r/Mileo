import { prisma } from '@/config/prisma';

export interface BootstrapInput {
  name: string;
  rideType: 'motorcycle' | 'bicycle' | 'both' | 'other';
  excitements: string[];
}

function deriveUsername(userId: string, name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, '_')
    .replace(/^_+|_+$/gu, '')
    .slice(0, 20);
  const suffix = userId.slice(0, 6);
  const base = slug.length >= 2 ? slug : 'rider';
  return `${base}_${suffix}`;
}

function vehicleTypesFromRideType(rideType: BootstrapInput['rideType']): string[] {
  if (rideType === 'both') return ['motorcycle', 'bicycle'];
  return [rideType];
}

export async function bootstrapProfile(
  userId: string,
  _email: string | undefined,
  input: BootstrapInput,
) {
  const existing = await prisma.profile.findUnique({ where: { id: userId } });
  const username = existing?.username ?? deriveUsername(userId, input.name);
  const vehicleTypes = vehicleTypesFromRideType(input.rideType);

  if (existing) {
    return prisma.profile.update({
      where: { id: userId },
      data: {
        displayName: input.name,
        vehicleTypes,
        excitements: input.excitements,
      },
    });
  }

  return prisma.profile.create({
    data: {
      id: userId,
      username,
      displayName: input.name,
      vehicleTypes,
      excitements: input.excitements,
    },
  });
}

export async function getAuthedProfile(userId: string, email: string | undefined) {
  const profile = await prisma.profile.findUnique({
    where: { id: userId },
    include: { coverageStats: true, homeState: { select: { id: true, name: true } } },
  });
  if (profile) {
    return { ...profile, email: email ?? null };
  }
  // Pre-bootstrap state: caller (frontend) should send user to /signup to complete.
  return {
    id: userId,
    email: email ?? null,
    profileComplete: false,
  };
}
