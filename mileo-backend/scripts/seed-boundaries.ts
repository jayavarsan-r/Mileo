// Load India state + district boundaries into the database.
// Idempotent — UPSERTs by (iso_code) for states and (state_id, name) for districts.
//
// Source: https://github.com/datta07/INDIAN-SHAPEFILES (CC0)
// Fallback: https://www.geoboundaries.org/  ADM1/ADM2 — India
//
// Run via: npm run seed:boundaries

import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const STATES_URL =
  process.env.STATES_GEOJSON_URL ??
  'https://raw.githubusercontent.com/datta07/INDIAN-SHAPEFILES/master/INDIA/INDIAN_STATES.geojson';
const DISTRICTS_URL =
  process.env.DISTRICTS_GEOJSON_URL ??
  'https://raw.githubusercontent.com/datta07/INDIAN-SHAPEFILES/master/INDIA/INDIAN_DISTRICTS.geojson';

interface Feature {
  type: 'Feature';
  geometry: { type: string; coordinates: unknown };
  properties: Record<string, unknown>;
}
interface FC {
  type: 'FeatureCollection';
  features: Feature[];
}

const prisma = new PrismaClient();

function isoForState(name: string): string {
  // Two-letter alpha placeholder; real ISO 3166-2:IN codes can be filled in later.
  const slug = name
    .toUpperCase()
    .replace(/[^A-Z]/gu, '')
    .slice(0, 6);
  return `IN-${slug}`;
}

function readProp(props: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = props[k];
    if (typeof v === 'string' && v.trim().length > 0) return v.trim();
  }
  throw new Error(`Property not found: ${keys.join(', ')}`);
}

async function seedStates(): Promise<Map<string, number>> {
  console.log(`Fetching states from ${STATES_URL}...`);
  const res = await axios.get<FC>(STATES_URL, { timeout: 60_000 });
  const features = res.data.features;
  console.log(`  ${features.length} state features`);
  const nameToId = new Map<string, number>();

  for (const f of features) {
    const name = readProp(f.properties, ['STNAME', 'NAME_1', 'name', 'st_nm', 'STATE']);
    const geojson = JSON.stringify(f.geometry);
    const iso = isoForState(name);
    const rows = await prisma.$queryRaw<Array<{ id: number }>>`
      INSERT INTO indian_states (name, iso_code, geom)
      VALUES (
        ${name},
        ${iso},
        ST_Multi(ST_MakeValid(ST_GeomFromGeoJSON(${geojson})))::geography
      )
      ON CONFLICT (iso_code) DO UPDATE
        SET name = EXCLUDED.name, geom = EXCLUDED.geom
      RETURNING id
    `;
    const id = rows[0]?.id;
    if (id) nameToId.set(name.toLowerCase(), id);
  }
  console.log(`  Inserted/updated ${nameToId.size} states`);
  return nameToId;
}

async function seedDistricts(stateMap: Map<string, number>): Promise<void> {
  console.log(`Fetching districts from ${DISTRICTS_URL}...`);
  const res = await axios.get<FC>(DISTRICTS_URL, { timeout: 120_000 });
  const features = res.data.features;
  console.log(`  ${features.length} district features`);
  let ok = 0;
  let failed = 0;

  for (const f of features) {
    try {
      const name = readProp(f.properties, ['DISTRICT', 'NAME_2', 'name', 'dt_name', 'dtname']);
      const stateNameRaw = readProp(f.properties, ['STATE', 'NAME_1', 'STNAME', 'st_nm']);
      const stateId = stateMap.get(stateNameRaw.toLowerCase());
      if (!stateId) {
        // Fallback: find by spatial containment of centroid.
        const centroidRows = await prisma.$queryRaw<Array<{ state_id: number | null }>>`
          SELECT (
            SELECT id FROM indian_states
            WHERE ST_Contains(geom::geometry, ST_Centroid(ST_GeomFromGeoJSON(${JSON.stringify(f.geometry)})))
            LIMIT 1
          ) AS state_id
        `;
        const fallback = centroidRows[0]?.state_id;
        if (!fallback) {
          failed += 1;
          continue;
        }
        await insertDistrict(name, fallback, f.geometry);
      } else {
        await insertDistrict(name, stateId, f.geometry);
      }
      ok += 1;
    } catch (err) {
      failed += 1;
      console.warn('  district failed:', (err as Error).message);
    }
  }
  console.log(`  Inserted/updated ${ok} districts, failed ${failed}`);
}

async function insertDistrict(name: string, stateId: number, geometry: unknown): Promise<void> {
  const geojson = JSON.stringify(geometry);
  await prisma.$executeRaw`
    INSERT INTO indian_districts (state_id, name, geom)
    VALUES (
      ${stateId},
      ${name},
      ST_Multi(ST_MakeValid(ST_GeomFromGeoJSON(${geojson})))::geography
    )
    ON CONFLICT (state_id, name) DO UPDATE SET geom = EXCLUDED.geom
  `;
}

async function main(): Promise<void> {
  const stateMap = await seedStates();
  await seedDistricts(stateMap);
  console.log('Done.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
