// Precompute approximate per-district road totals.
//
// MVP approach: use a hand-curated state-level road-km lookup sourced from
// public NHAI / PWD figures, then distribute to districts proportional to
// district area. This is acknowledged in the README as an approximation;
// a future job will pull real OSM road network lengths per district.

import { PrismaClient } from '@prisma/client';

// Approximate total road network in km per state. Add states as data comes in.
const STATE_ROAD_KM: Record<string, number> = {
  'andhra pradesh': 240000,
  'arunachal pradesh': 22000,
  assam: 290000,
  bihar: 200000,
  chhattisgarh: 95000,
  goa: 11000,
  gujarat: 230000,
  haryana: 35000,
  'himachal pradesh': 40000,
  jharkhand: 100000,
  karnataka: 320000,
  kerala: 230000,
  'madhya pradesh': 290000,
  maharashtra: 320000,
  manipur: 14000,
  meghalaya: 13000,
  mizoram: 9000,
  nagaland: 16000,
  odisha: 250000,
  punjab: 85000,
  rajasthan: 230000,
  sikkim: 4000,
  'tamil nadu': 270000,
  telangana: 140000,
  tripura: 28000,
  'uttar pradesh': 410000,
  uttarakhand: 50000,
  'west bengal': 320000,
  delhi: 33000,
  'jammu and kashmir': 40000,
  ladakh: 5000,
};

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const states = await prisma.indianState.findMany({ select: { id: true, name: true } });
  for (const s of states) {
    const km = STATE_ROAD_KM[s.name.toLowerCase()];
    if (km === undefined) {
      console.warn(`No road data for state ${s.name}`);
      continue;
    }
    await prisma.indianState.update({ where: { id: s.id }, data: { totalRoadKm: km } });
    // Distribute to districts proportional to area.
    await prisma.$executeRaw`
      WITH areas AS (
        SELECT id, ST_Area(geom::geometry) AS a
        FROM indian_districts WHERE state_id = ${s.id}
      ),
      tot AS (SELECT SUM(a) AS total FROM areas)
      UPDATE indian_districts d
      SET total_road_km = (areas.a / NULLIF(tot.total, 0)) * ${km}
      FROM areas, tot
      WHERE d.id = areas.id
    `;
    console.log(`Set ${s.name}: ${km} km`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
