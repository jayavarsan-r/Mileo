// Force-recompute coverage stats for all users.
// Useful after schema changes or scoring formula updates.

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// We import compiled module — but to keep this script standalone-runnable
// via tsx we duplicate the persistStats logic in a thin wrapper.
async function main(): Promise<void> {
  const users = await prisma.profile.findMany({ select: { id: true } });
  console.log(`Recomputing stats for ${users.length} users`);
  // dynamic import so tsx resolves @/ paths correctly only when needed
  const { persistStats } = await import('../src/services/coverage.service');
  for (const u of users) {
    try {
      await persistStats(u.id);
      console.log(`  ok ${u.id}`);
    } catch (err) {
      console.warn(`  failed ${u.id}:`, (err as Error).message);
    }
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
