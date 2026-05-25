import { prisma } from '@/config/prisma';

export interface TickerEntry {
  id: string;
  action_type: string;
  metadata: unknown;
  state_id: number | null;
  created_at: Date;
  user: { username: string; display_name: string; avatar_url: string | null };
  relative_time: string;
}

export async function getTicker(stateId: number | null, limit = 10): Promise<TickerEntry[]> {
  const items = await prisma.activityFeed.findMany({
    where: stateId !== null ? { stateId } : {},
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: { user: { select: { username: true, displayName: true, avatarUrl: true } } },
  });
  return items.map((i) => ({
    id: i.id,
    action_type: i.actionType,
    metadata: i.metadata,
    state_id: i.stateId,
    created_at: i.createdAt,
    user: {
      username: i.user.username,
      display_name: i.user.displayName,
      avatar_url: i.user.avatarUrl,
    },
    relative_time: relativeTime(i.createdAt),
  }));
}

function relativeTime(d: Date): string {
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (sec < 60) return 'just now';
  if (sec < 3600) return `${Math.floor(sec / 60)} min ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} hr ago`;
  return `${Math.floor(sec / 86400)}d ago`;
}
