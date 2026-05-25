import { prisma } from '@/config/prisma';

export type Rarity = 'uncharted' | 'rare' | 'explored' | 'common';

export function rarityFromClaimCount(count: number): Rarity {
  if (count < 10) return 'uncharted';
  if (count < 50) return 'rare';
  if (count < 500) return 'explored';
  return 'common';
}

interface DistrictHit {
  district_id: number;
  state_id: number;
  total_claims: number;
}

interface ClaimResult {
  newDistricts: Array<{ districtId: number; stateId: number; rarity: Rarity }>;
  newStates: Array<{ stateId: number; rarity: Rarity }>;
}

/**
 * Detect newly entered districts/states for a given ride and insert claim rows.
 * Idempotent: re-running for the same ride does not double-claim.
 */
export async function claimTerritoriesForRide(
  userId: string,
  rideId: string,
  startedAt: Date,
): Promise<ClaimResult> {
  // Find every district the ride track intersects, excluding ones the user
  // has already claimed.
  const districtHits = await prisma.$queryRaw<DistrictHit[]>`
    SELECT d.id AS district_id, d.state_id, d.total_claims
    FROM indian_districts d
    JOIN rides r ON r.id = ${rideId}::uuid
    WHERE ST_Intersects(r.track_geom, d.geom)
      AND NOT EXISTS (
        SELECT 1 FROM user_claimed_districts cd
        WHERE cd.user_id = ${userId}::uuid AND cd.district_id = d.id
      )
  `;

  const newDistricts: ClaimResult['newDistricts'] = [];
  for (const hit of districtHits) {
    const rarity = rarityFromClaimCount(hit.total_claims);
    await prisma.$executeRaw`
      INSERT INTO user_claimed_districts (
        id, user_id, district_id, first_claimed_at, first_ride_id, rarity_at_claim
      ) VALUES (
        gen_random_uuid(), ${userId}::uuid, ${hit.district_id},
        ${startedAt}, ${rideId}::uuid, ${rarity}
      )
      ON CONFLICT (user_id, district_id) DO NOTHING
    `;
    await prisma.$executeRaw`
      UPDATE indian_districts SET total_claims = total_claims + 1 WHERE id = ${hit.district_id}
    `;
    await prisma.$executeRaw`
      INSERT INTO activity_feed (id, user_id, action_type, metadata, state_id, created_at)
      VALUES (
        gen_random_uuid(), ${userId}::uuid, 'district_claim',
        ${JSON.stringify({ district_id: hit.district_id, rarity })}::jsonb,
        ${hit.state_id}, now()
      )
    `;
    if (rarity === 'uncharted' || rarity === 'rare') {
      await prisma.$executeRaw`
        INSERT INTO activity_feed (id, user_id, action_type, metadata, state_id, created_at)
        VALUES (
          gen_random_uuid(), ${userId}::uuid, 'rare_claim',
          ${JSON.stringify({ district_id: hit.district_id, rarity })}::jsonb,
          ${hit.state_id}, now()
        )
      `;
    }
    newDistricts.push({ districtId: hit.district_id, stateId: hit.state_id, rarity });
  }

  // New states: any state with at least one newly claimed district whose row
  // doesn't yet exist in user_claimed_states.
  const newStates: ClaimResult['newStates'] = [];
  const stateIds = [...new Set(newDistricts.map((d) => d.stateId))];
  for (const sid of stateIds) {
    const existing = await prisma.userClaimedState.findUnique({
      where: { userId_stateId: { userId, stateId: sid } },
    });
    if (existing) continue;
    const totalDistrictsInState = await prisma.indianDistrict.count({ where: { stateId: sid } });
    const totalClaimsInState = await prisma.userClaimedDistrict.count({
      where: { userId, district: { stateId: sid } },
    });
    // State rarity uses share of districts already claimed by this user as
    // a proxy — proper population-based rarity would need an aggregate table.
    const rarity: Rarity =
      totalClaimsInState >= Math.max(1, totalDistrictsInState * 0.75)
        ? 'common'
        : totalClaimsInState >= Math.max(1, totalDistrictsInState * 0.25)
          ? 'explored'
          : 'rare';
    await prisma.$executeRaw`
      INSERT INTO user_claimed_states (
        id, user_id, state_id, first_claimed_at, first_ride_id, rarity_at_claim
      ) VALUES (
        gen_random_uuid(), ${userId}::uuid, ${sid}, ${startedAt}, ${rideId}::uuid, ${rarity}
      )
      ON CONFLICT (user_id, state_id) DO NOTHING
    `;
    await prisma.$executeRaw`
      INSERT INTO activity_feed (id, user_id, action_type, metadata, state_id, created_at)
      VALUES (
        gen_random_uuid(), ${userId}::uuid, 'state_claim',
        ${JSON.stringify({ state_id: sid })}::jsonb, ${sid}, now()
      )
    `;
    newStates.push({ stateId: sid, rarity });
  }

  return { newDistricts, newStates };
}
