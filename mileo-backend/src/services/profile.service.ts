import { prisma } from '@/config/prisma';
import { ApiError } from '@/middleware/error-handler';

export async function getMe(userId: string) {
  const me = await prisma.profile.findUnique({
    where: { id: userId },
    include: { coverageStats: true, homeState: { select: { id: true, name: true } } },
  });
  if (!me) {
    // Mobile may hit this immediately after sign-up. Create a minimal stub.
    return prisma.profile.create({
      data: {
        id: userId,
        username: `rider_${userId.slice(0, 8)}`,
        displayName: 'Rider',
      },
    });
  }
  return me;
}

export interface UpdateProfileInput {
  display_name?: string;
  bio?: string;
  home_city?: string;
  home_state_id?: number;
  conquest_color?: string;
  vehicle_types?: string[];
  avatar_url?: string;
}

export async function updateMe(userId: string, input: UpdateProfileInput) {
  const data: Record<string, unknown> = {};
  if (input.display_name !== undefined) data.displayName = input.display_name;
  if (input.bio !== undefined) data.bio = input.bio;
  if (input.home_city !== undefined) data.homeCity = input.home_city;
  if (input.home_state_id !== undefined) data.homeStateId = input.home_state_id;
  if (input.conquest_color !== undefined) data.conquestColor = input.conquest_color;
  if (input.vehicle_types !== undefined) data.vehicleTypes = input.vehicle_types;
  if (input.avatar_url !== undefined) data.avatarUrl = input.avatar_url;
  return prisma.profile.update({ where: { id: userId }, data });
}

export async function getByUsername(username: string) {
  const p = await prisma.profile.findUnique({
    where: { username: username.toLowerCase() },
    include: {
      coverageStats: true,
      homeState: { select: { id: true, name: true } },
    },
  });
  if (!p) throw new ApiError('PROFILE_NOT_FOUND', 'Profile not found', 404);
  return p;
}
