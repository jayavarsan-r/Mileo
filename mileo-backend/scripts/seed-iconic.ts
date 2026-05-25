/* Seed iconic routes + places. Idempotent — uses slug/name keys with ON CONFLICT. */
import 'dotenv/config';
import { prisma } from '@/config/prisma';

interface RouteSegmentSeed {
  from: string;
  to: string;
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
  distanceKm: number;
}

interface RouteSeed {
  slug: string;
  name: string;
  description: string;
  difficulty: 'easy' | 'moderate' | 'hard';
  region: string;
  coverImageUrl: string;
  segments: RouteSegmentSeed[];
}

const ROUTES: RouteSeed[] = [
  {
    slug: 'spiti-loop',
    name: 'Spiti Loop',
    description: 'High-altitude desert traverse through Himachal Pradesh.',
    difficulty: 'hard',
    region: 'Himalayas',
    coverImageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
    segments: [
      { from: 'Shimla', to: 'Narkanda', fromLat: 31.1048, fromLng: 77.1734, toLat: 31.2585, toLng: 77.4632, distanceKm: 65 },
      { from: 'Narkanda', to: 'Sangla', fromLat: 31.2585, fromLng: 77.4632, toLat: 31.4244, toLng: 78.2654, distanceKm: 155 },
      { from: 'Sangla', to: 'Tabo', fromLat: 31.4244, fromLng: 78.2654, toLat: 32.0958, toLng: 78.3833, distanceKm: 220 },
      { from: 'Tabo', to: 'Kaza', fromLat: 32.0958, fromLng: 78.3833, toLat: 32.2261, toLng: 78.0712, distanceKm: 50 },
      { from: 'Kaza', to: 'Manali', fromLat: 32.2261, fromLng: 78.0712, toLat: 32.2396, toLng: 77.1887, distanceKm: 195 },
    ],
  },
  {
    slug: 'manali-leh',
    name: 'Manali to Leh',
    description: 'The legendary 470km Himalayan highway.',
    difficulty: 'hard',
    region: 'Himalayas',
    coverImageUrl: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400',
    segments: [
      { from: 'Manali', to: 'Keylong', fromLat: 32.2396, fromLng: 77.1887, toLat: 32.5697, toLng: 77.0289, distanceKm: 115 },
      { from: 'Keylong', to: 'Sarchu', fromLat: 32.5697, fromLng: 77.0289, toLat: 32.9100, toLng: 77.4658, distanceKm: 105 },
      { from: 'Sarchu', to: 'Pang', fromLat: 32.9100, fromLng: 77.4658, toLat: 33.0972, toLng: 77.7567, distanceKm: 80 },
      { from: 'Pang', to: 'Leh', fromLat: 33.0972, fromLng: 77.7567, toLat: 34.1526, toLng: 77.5771, distanceKm: 170 },
    ],
  },
  {
    slug: 'ecr-chennai',
    name: 'East Coast Road',
    description: 'Chennai to Pondicherry along the Bay of Bengal.',
    difficulty: 'easy',
    region: 'South India',
    coverImageUrl: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400',
    segments: [
      { from: 'Chennai', to: 'Mahabalipuram', fromLat: 13.0827, fromLng: 80.2707, toLat: 12.6189, toLng: 80.1979, distanceKm: 55 },
      { from: 'Mahabalipuram', to: 'Pondicherry', fromLat: 12.6189, fromLng: 80.1979, toLat: 11.9416, toLng: 79.8083, distanceKm: 105 },
    ],
  },
  {
    slug: 'coorg-circuit',
    name: 'Coorg Coffee Circuit',
    description: 'Hill-station loop through Karnataka coffee country.',
    difficulty: 'moderate',
    region: 'South India',
    coverImageUrl: 'https://images.unsplash.com/photo-1562668166-a0d7b1c26c01?w=400',
    segments: [
      { from: 'Madikeri', to: 'Virajpet', fromLat: 12.4244, fromLng: 75.7382, toLat: 12.1969, toLng: 75.8050, distanceKm: 35 },
      { from: 'Virajpet', to: 'Gonikoppal', fromLat: 12.1969, fromLng: 75.8050, toLat: 12.2107, toLng: 75.9528, distanceKm: 18 },
      { from: 'Gonikoppal', to: 'Madikeri', fromLat: 12.2107, fromLng: 75.9528, toLat: 12.4244, toLng: 75.7382, distanceKm: 42 },
    ],
  },
  {
    slug: 'western-ghats',
    name: 'Western Ghats Ridge',
    description: 'Hill drives through Kerala and Tamil Nadu.',
    difficulty: 'moderate',
    region: 'South India',
    coverImageUrl: 'https://images.unsplash.com/photo-1580873436827-0bd22acdd67d?w=400',
    segments: [
      { from: 'Munnar', to: 'Thekkady', fromLat: 10.0889, fromLng: 77.0595, toLat: 9.5916, toLng: 77.1602, distanceKm: 95 },
      { from: 'Thekkady', to: 'Kodaikanal', fromLat: 9.5916, fromLng: 77.1602, toLat: 10.2381, toLng: 77.4892, distanceKm: 165 },
      { from: 'Kodaikanal', to: 'Ooty', fromLat: 10.2381, fromLng: 77.4892, toLat: 11.4102, toLng: 76.6950, distanceKm: 270 },
    ],
  },
];

interface PlaceSeed {
  name: string;
  area: string;
  type: string;
  lat: number;
  lng: number;
  imageUrl?: string;
}

const PLACES: PlaceSeed[] = [
  { name: 'Mahabalipuram', area: 'Tamil Nadu', type: 'heritage', lat: 12.6189, lng: 80.1979 },
  { name: 'Pondicherry', area: 'UT', type: 'town', lat: 11.9416, lng: 79.8083 },
  { name: 'Auroville', area: 'Tamil Nadu', type: 'town', lat: 12.0061, lng: 79.8092 },
  { name: 'Tranquebar', area: 'Tamil Nadu', type: 'heritage', lat: 11.0294, lng: 79.8520 },
  { name: 'Yelagiri', area: 'Tamil Nadu', type: 'hill', lat: 12.5839, lng: 78.6394 },
  { name: 'Kotagiri', area: 'Tamil Nadu', type: 'hill', lat: 11.4194, lng: 76.8625 },
  { name: 'Hampi', area: 'Karnataka', type: 'heritage', lat: 15.3350, lng: 76.4600 },
  { name: 'Gokarna', area: 'Karnataka', type: 'beach', lat: 14.5479, lng: 74.3188 },
  { name: 'Munnar', area: 'Kerala', type: 'hill', lat: 10.0889, lng: 77.0595 },
  { name: 'Alleppey', area: 'Kerala', type: 'backwater', lat: 9.4981, lng: 76.3388 },
];

function toLineWkt(segs: RouteSegmentSeed[]): string {
  const pts: string[] = [];
  segs.forEach((s, i) => {
    if (i === 0) pts.push(`${s.fromLng} ${s.fromLat}`);
    pts.push(`${s.toLng} ${s.toLat}`);
  });
  return `LINESTRING(${pts.join(', ')})`;
}

async function main(): Promise<void> {
  console.log('Seeding iconic routes...');
  for (const r of ROUTES) {
    const total = r.segments.reduce((sum, s) => sum + s.distanceKm, 0);
    const wkt = toLineWkt(r.segments);
    const inserted = await prisma.$queryRaw<Array<{ id: string }>>`
      INSERT INTO iconic_routes (slug, name, description, total_distance_km, cover_image_url, difficulty, region, geom)
      VALUES (
        ${r.slug}, ${r.name}, ${r.description}, ${total}, ${r.coverImageUrl}, ${r.difficulty}, ${r.region},
        ST_GeogFromText(${`SRID=4326;${wkt}`})
      )
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        total_distance_km = EXCLUDED.total_distance_km,
        cover_image_url = EXCLUDED.cover_image_url,
        difficulty = EXCLUDED.difficulty,
        region = EXCLUDED.region,
        geom = EXCLUDED.geom
      RETURNING id
    `;
    const routeId = inserted[0]!.id;

    await prisma.$executeRaw`DELETE FROM iconic_route_segments WHERE route_id = ${routeId}::uuid`;

    for (let i = 0; i < r.segments.length; i += 1) {
      const s = r.segments[i]!;
      const segWkt = `LINESTRING(${s.fromLng} ${s.fromLat}, ${s.toLng} ${s.toLat})`;
      await prisma.$executeRaw`
        INSERT INTO iconic_route_segments (
          route_id, sequence_index, from_name, to_name,
          from_lat, from_lng, to_lat, to_lng, distance_km, geom
        ) VALUES (
          ${routeId}::uuid, ${i}, ${s.from}, ${s.to},
          ${s.fromLat}, ${s.fromLng}, ${s.toLat}, ${s.toLng}, ${s.distanceKm},
          ST_GeogFromText(${`SRID=4326;${segWkt}`})
        )
      `;
    }
    console.log(`  ✓ ${r.name} (${r.segments.length} segments, ${total.toFixed(0)}km)`);
  }

  console.log('Seeding iconic places...');
  for (const p of PLACES) {
    await prisma.$executeRaw`
      INSERT INTO iconic_places (name, area, type, lat, lng, image_url, location)
      VALUES (
        ${p.name}, ${p.area}, ${p.type}, ${p.lat}, ${p.lng}, ${p.imageUrl ?? null},
        ST_GeogFromText(${`SRID=4326;POINT(${p.lng} ${p.lat})`})
      )
      ON CONFLICT DO NOTHING
    `;
  }
  console.log(`  ✓ ${PLACES.length} places ensured`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
