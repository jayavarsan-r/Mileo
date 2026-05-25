import { prisma } from '@/config/prisma';
import type { Rarity } from './territory.service';

const ROAD_CLASS_MULTIPLIER: Record<string, number> = {
  motorway: 1.0,
  trunk: 1.0,
  primary: 1.0,
  secondary: 1.5,
  tertiary: 1.5,
  residential: 2.0,
  unclassified: 2.0,
  track: 3.0,
  path: 3.0,
};

const RARITY_BONUS: Record<Rarity, number> = {
  uncharted: 500,
  rare: 150,
  explored: 30,
  common: 10,
};

/** Compute the coverage score from the live tables. Pure read; caller persists. */
export async function computeScore(userId: string): Promise<{
  roadScore: number;
  territoryBonus: number;
  depthBonus: number;
  consistencyActive: boolean;
  totalScore: number;
  totalRoadMeters: number;
  unchartedClaims: number;
  rareClaims: number;
  districtsClaimed: number;
  statesClaimed: number;
}> {
  // Road score: sum length × class multiplier
  const classRows = await prisma.$queryRaw<Array<{ road_class: string | null; total: string }>>`
    SELECT road_class, SUM(length_meters)::text AS total
    FROM user_ridden_segments
    WHERE user_id = ${userId}::uuid
    GROUP BY road_class
  `;
  let totalRoadMeters = 0;
  let roadScoreRaw = 0;
  for (const row of classRows) {
    const meters = Number(row.total);
    totalRoadMeters += meters;
    const mult = row.road_class ? ROAD_CLASS_MULTIPLIER[row.road_class] ?? 1.5 : 1.5;
    roadScoreRaw += meters * mult;
  }
  const roadScore = roadScoreRaw / 1000;

  // Territory bonus + counts
  const districts = await prisma.userClaimedDistrict.findMany({
    where: { userId },
    select: { districtId: true, rarityAtClaim: true },
  });
  let territoryBonus = 0;
  let unchartedClaims = 0;
  let rareClaims = 0;
  for (const c of districts) {
    territoryBonus += RARITY_BONUS[c.rarityAtClaim as Rarity] ?? 0;
    if (c.rarityAtClaim === 'uncharted') unchartedClaims += 1;
    if (c.rarityAtClaim === 'rare') rareClaims += 1;
  }

  const statesClaimed = await prisma.userClaimedState.count({ where: { userId } });

  // Depth bonus: per-district coverage % thresholds
  const depthRows = await prisma.$queryRaw<Array<{ pct: string }>>`
    SELECT (SUM(s.length_meters) / NULLIF(d.total_road_km * 1000, 0))::text AS pct
    FROM user_ridden_segments s
    JOIN indian_districts d ON d.id = s.district_id
    WHERE s.user_id = ${userId}::uuid AND d.total_road_km IS NOT NULL
    GROUP BY d.id, d.total_road_km
  `;
  let depthBonus = 0;
  for (const row of depthRows) {
    const pct = Number(row.pct) * 100;
    if (pct >= 75) depthBonus += 200;
    else if (pct >= 50) depthBonus += 100;
    else if (pct >= 25) depthBonus += 50;
  }

  // Consistency multiplier: at least one ride in each of the last 4 calendar weeks.
  const consistencyActive = await hasWeeklyConsistency(userId);
  const multiplier = consistencyActive ? 1.1 : 1.0;
  const totalScore = Math.round((roadScore + territoryBonus + depthBonus) * multiplier);

  return {
    roadScore: Math.round(roadScore),
    territoryBonus,
    depthBonus,
    consistencyActive,
    totalScore,
    totalRoadMeters: Math.round(totalRoadMeters),
    unchartedClaims,
    rareClaims,
    districtsClaimed: districts.length,
    statesClaimed,
  };
}

async function hasWeeklyConsistency(userId: string): Promise<boolean> {
  const rows = await prisma.$queryRaw<Array<{ weeks: number }>>`
    SELECT COUNT(DISTINCT date_trunc('week', started_at))::int AS weeks
    FROM rides
    WHERE user_id = ${userId}::uuid
      AND deleted_at IS NULL
      AND started_at >= now() - interval '4 weeks'
  `;
  return (rows[0]?.weeks ?? 0) >= 4;
}

export async function persistStats(userId: string): Promise<void> {
  const score = await computeScore(userId);
  const rideCount = await prisma.ride.count({ where: { userId, deletedAt: null } });
  await prisma.userCoverageStats.upsert({
    where: { userId },
    create: {
      userId,
      totalRoadMeters: score.totalRoadMeters,
      totalRides: rideCount,
      districtsClaimed: score.districtsClaimed,
      statesClaimed: score.statesClaimed,
      unchartedClaims: score.unchartedClaims,
      rareClaims: score.rareClaims,
      coverageScore: score.totalScore,
    },
    update: {
      totalRoadMeters: score.totalRoadMeters,
      totalRides: rideCount,
      districtsClaimed: score.districtsClaimed,
      statesClaimed: score.statesClaimed,
      unchartedClaims: score.unchartedClaims,
      rareClaims: score.rareClaims,
      coverageScore: score.totalScore,
    },
  });
}

export async function coverageByState(
  userId: string,
): Promise<Array<{ state_id: number; state_name: string; ridden_meters: number; total_meters: number; pct: number }>> {
  const rows = await prisma.$queryRaw<
    Array<{ state_id: number; state_name: string; ridden_meters: string; total_meters: string }>
  >`
    SELECT s.id AS state_id, s.name AS state_name,
           COALESCE(SUM(seg.length_meters), 0)::text AS ridden_meters,
           COALESCE(s.total_road_km * 1000, 0)::text AS total_meters
    FROM indian_states s
    JOIN user_ridden_segments seg ON seg.state_id = s.id AND seg.user_id = ${userId}::uuid
    GROUP BY s.id
    ORDER BY ridden_meters DESC
  `;
  return rows.map((r) => {
    const ridden = Number(r.ridden_meters);
    const total = Number(r.total_meters);
    return {
      state_id: r.state_id,
      state_name: r.state_name,
      ridden_meters: ridden,
      total_meters: total,
      pct: total > 0 ? Math.round((ridden / total) * 10000) / 100 : 0,
    };
  });
}

export async function coverageByDistrict(
  userId: string,
  stateId: number,
): Promise<Array<{ district_id: number; district_name: string; ridden_meters: number; total_meters: number; pct: number }>> {
  const rows = await prisma.$queryRaw<
    Array<{
      district_id: number;
      district_name: string;
      ridden_meters: string;
      total_meters: string;
    }>
  >`
    SELECT d.id AS district_id, d.name AS district_name,
           COALESCE(SUM(seg.length_meters), 0)::text AS ridden_meters,
           COALESCE(d.total_road_km * 1000, 0)::text AS total_meters
    FROM indian_districts d
    LEFT JOIN user_ridden_segments seg
      ON seg.district_id = d.id AND seg.user_id = ${userId}::uuid
    WHERE d.state_id = ${stateId}
    GROUP BY d.id
    HAVING COALESCE(SUM(seg.length_meters), 0) > 0
    ORDER BY ridden_meters DESC
  `;
  return rows.map((r) => {
    const ridden = Number(r.ridden_meters);
    const total = Number(r.total_meters);
    return {
      district_id: r.district_id,
      district_name: r.district_name,
      ridden_meters: ridden,
      total_meters: total,
      pct: total > 0 ? Math.round((ridden / total) * 10000) / 100 : 0,
    };
  });
}

export async function percentileInState(userId: string, stateId: number): Promise<number> {
  const rows = await prisma.$queryRaw<Array<{ pct: string }>>`
    WITH user_score AS (
      SELECT coverage_score FROM user_coverage_stats WHERE user_id = ${userId}::uuid
    )
    SELECT (100.0 * (
      SELECT COUNT(*) FROM user_coverage_stats s
      JOIN profiles p ON p.id = s.user_id
      WHERE p.home_state_id = ${stateId} AND s.coverage_score <= (SELECT coverage_score FROM user_score)
    ) / NULLIF((
      SELECT COUNT(*) FROM user_coverage_stats s2
      JOIN profiles p2 ON p2.id = s2.user_id
      WHERE p2.home_state_id = ${stateId}
    ), 0))::text AS pct
  `;
  return Math.round(Number(rows[0]?.pct ?? 0));
}
