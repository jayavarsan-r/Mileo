import { prisma } from '@/config/prisma';
import { ApiError } from '@/middleware/error-handler';

/**
 * Compute how much of an iconic route the user has covered.
 * For each route, intersect its geom with the user's segments and sum the length.
 * Returns user_km_covered + user_completion_percent.
 */
export async function listRoutes(userId: string) {
  const rows = await prisma.$queryRaw<
    Array<{
      id: string;
      slug: string;
      name: string;
      description: string | null;
      total_distance_km: string;
      cover_image_url: string | null;
      difficulty: string;
      region: string;
      completions_count: number;
      user_meters_covered: string | null;
    }>
  >`
    SELECT
      r.id, r.slug, r.name, r.description,
      r.total_distance_km::text,
      r.cover_image_url, r.difficulty, r.region, r.completions_count,
      COALESCE((
        SELECT SUM(ST_Length(ST_Intersection(r.geom::geometry, ST_Buffer(s.geom::geometry, 0.0005))::geography))
        FROM user_ridden_segments s
        WHERE s.user_id = ${userId}::uuid
          AND ST_DWithin(s.geom, r.geom, 200)
      ), 0)::text AS user_meters_covered
    FROM iconic_routes r
    ORDER BY r.completions_count DESC, r.name ASC
  `;

  return rows.map((r) => {
    const totalKm = Number(r.total_distance_km);
    const userKm = Math.round((Number(r.user_meters_covered) / 1000) * 10) / 10;
    return {
      id: r.id,
      slug: r.slug,
      name: r.name,
      description: r.description ?? '',
      total_distance_km: totalKm,
      user_completion_percent: totalKm > 0 ? Math.min(100, Math.round((userKm / totalKm) * 1000) / 10) : 0,
      user_km_covered: userKm,
      cover_image_url: r.cover_image_url ?? '',
      difficulty: r.difficulty,
      region: r.region,
    };
  });
}

export async function getRouteDetail(userId: string, idOrSlug: string) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u.test(idOrSlug);
  const route = await prisma.iconicRoute.findFirst({
    where: isUuid ? { id: idOrSlug } : { slug: idOrSlug },
  });
  if (!route) throw new ApiError('ROUTE_NOT_FOUND', 'Iconic route not found', 404);

  const segments = await prisma.$queryRaw<
    Array<{
      id: string;
      sequence_index: number;
      from_name: string;
      to_name: string;
      from_lat: number | null;
      from_lng: number | null;
      to_lat: number | null;
      to_lng: number | null;
      distance_km: string;
      geojson: unknown;
      user_meters: string | null;
    }>
  >`
    SELECT
      seg.id, seg.sequence_index, seg.from_name, seg.to_name,
      seg.from_lat, seg.from_lng, seg.to_lat, seg.to_lng,
      seg.distance_km::text,
      ST_AsGeoJSON(seg.geom::geometry)::jsonb AS geojson,
      COALESCE((
        SELECT SUM(ST_Length(ST_Intersection(seg.geom::geometry, ST_Buffer(s.geom::geometry, 0.0005))::geography))
        FROM user_ridden_segments s
        WHERE s.user_id = ${userId}::uuid AND ST_DWithin(s.geom, seg.geom, 200)
      ), 0)::text AS user_meters
    FROM iconic_route_segments seg
    WHERE seg.route_id = ${route.id}::uuid
    ORDER BY seg.sequence_index ASC
  `;

  const totalKm = Number(route.totalDistanceKm);
  const userKm = segments.reduce((sum, s) => sum + Number(s.user_meters) / 1000, 0);

  const places = await prisma.$queryRaw<
    Array<{ id: string; name: string; lat: number; lng: number; type: string }>
  >`
    SELECT p.id, p.name, p.lat, p.lng, p.type
    FROM iconic_places p
    JOIN iconic_routes r ON r.id = ${route.id}::uuid
    WHERE ST_DWithin(p.location, r.geom, 30000)
    LIMIT 20
  `;

  return {
    id: route.id,
    slug: route.slug,
    name: route.name,
    description: route.description ?? '',
    total_distance_km: totalKm,
    user_completion_percent: totalKm > 0 ? Math.min(100, Math.round((userKm / totalKm) * 1000) / 10) : 0,
    user_km_covered: Math.round(userKm * 10) / 10,
    cover_image_url: route.coverImageUrl ?? '',
    difficulty: route.difficulty,
    region: route.region,
    completions_count: route.completionsCount,
    segments: segments.map((s) => ({
      id: s.id,
      sequence_index: s.sequence_index,
      from: s.from_name,
      to: s.to_name,
      from_lat: s.from_lat,
      from_lng: s.from_lng,
      to_lat: s.to_lat,
      to_lng: s.to_lng,
      distance_km: Number(s.distance_km),
      user_covered: Number(s.user_meters) / 1000 >= Number(s.distance_km) * 0.85,
      user_km_covered: Math.round((Number(s.user_meters) / 1000) * 10) / 10,
      geojson: s.geojson,
    })),
    places_to_explore: places.map((p) => ({
      id: p.id,
      name: p.name,
      type: p.type,
      lat: p.lat,
      lng: p.lng,
    })),
  };
}

export async function nearbyPlaces(
  userId: string,
  lat: number,
  lng: number,
  radiusKm: number,
) {
  const rows = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      area: string | null;
      type: string;
      lat: number;
      lng: number;
      image_url: string | null;
      dist_meters: string;
      visited: boolean;
    }>
  >`
    SELECT p.id, p.name, p.area, p.type, p.lat, p.lng, p.image_url,
           ST_Distance(p.location, ST_GeogFromText('SRID=4326;POINT(' || ${lng} || ' ' || ${lat} || ')'))::text AS dist_meters,
           EXISTS (
             SELECT 1 FROM user_ridden_segments s
             WHERE s.user_id = ${userId}::uuid
               AND ST_DWithin(s.geom, p.location, 1500)
           ) AS visited
    FROM iconic_places p
    WHERE ST_DWithin(p.location, ST_GeogFromText('SRID=4326;POINT(' || ${lng} || ' ' || ${lat} || ')'), ${radiusKm * 1000})
    ORDER BY dist_meters ASC
    LIMIT 50
  `;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    area: r.area ?? '',
    type: r.type,
    lat: r.lat,
    lng: r.lng,
    image_url: r.image_url ?? null,
    distance_from_user_km: Math.round((Number(r.dist_meters) / 1000) * 10) / 10,
    user_visited: r.visited,
  }));
}

export async function microExploration(userId: string, districtId?: number) {
  const profile = await prisma.profile.findUnique({
    where: { id: userId },
    select: { homeStateId: true },
  });

  let resolvedDistrict: { id: number; name: string; totalRoadKm: number | null } | null = null;
  if (districtId) {
    const d = await prisma.indianDistrict.findUnique({ where: { id: districtId } });
    if (d) resolvedDistrict = { id: d.id, name: d.name, totalRoadKm: d.totalRoadKm ? Number(d.totalRoadKm) : null };
  } else if (profile?.homeStateId) {
    // Use district with most user activity in their home state, fallback to any district.
    const top = await prisma.$queryRaw<Array<{ id: number; name: string; total_road_km: string | null }>>`
      SELECT d.id, d.name, d.total_road_km::text
      FROM user_ridden_segments s
      JOIN indian_districts d ON d.id = s.district_id
      WHERE s.user_id = ${userId}::uuid AND d.state_id = ${profile.homeStateId}
      GROUP BY d.id, d.name, d.total_road_km
      ORDER BY SUM(s.length_meters) DESC
      LIMIT 1
    `;
    if (top[0]) {
      resolvedDistrict = {
        id: top[0].id,
        name: top[0].name,
        totalRoadKm: top[0].total_road_km ? Number(top[0].total_road_km) : null,
      };
    }
  }

  if (!resolvedDistrict) {
    return {
      district_name: 'your district',
      coverage_percent: 0,
      new_places_this_month: 0,
      unvisited_places: [],
    };
  }

  const ridden = await prisma.$queryRaw<Array<{ m: string }>>`
    SELECT COALESCE(SUM(length_meters), 0)::text AS m
    FROM user_ridden_segments
    WHERE user_id = ${userId}::uuid AND district_id = ${resolvedDistrict.id}
  `;
  const riddenKm = Number(ridden[0]?.m ?? 0) / 1000;
  const totalKm = resolvedDistrict.totalRoadKm ?? 0;

  const newThisMonth = await prisma.$queryRaw<Array<{ n: number }>>`
    SELECT COUNT(DISTINCT seg.osm_way_id)::int AS n
    FROM user_ridden_segments seg
    WHERE seg.user_id = ${userId}::uuid
      AND seg.district_id = ${resolvedDistrict.id}
      AND seg.first_ridden_at >= date_trunc('month', now())
  `;

  const unvisited = await prisma.$queryRaw<
    Array<{ id: string; name: string; area: string | null; lat: number; lng: number; image_url: string | null }>
  >`
    SELECT p.id, p.name, p.area, p.lat, p.lng, p.image_url
    FROM iconic_places p
    WHERE p.district_id = ${resolvedDistrict.id}
       OR ST_DWithin(p.location, (SELECT geom FROM indian_districts WHERE id = ${resolvedDistrict.id}), 5000)
    ORDER BY p.created_at DESC
    LIMIT 6
  `;

  return {
    district_id: resolvedDistrict.id,
    district_name: resolvedDistrict.name,
    coverage_percent: totalKm > 0 ? Math.round((riddenKm / totalKm) * 1000) / 10 : 0,
    new_places_this_month: newThisMonth[0]?.n ?? 0,
    unvisited_places: unvisited.map((p) => ({
      id: p.id,
      name: p.name,
      area: p.area ?? '',
      lat: p.lat,
      lng: p.lng,
      image_url: p.image_url,
    })),
  };
}
