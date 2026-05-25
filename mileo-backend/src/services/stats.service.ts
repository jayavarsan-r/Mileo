import { prisma } from '@/config/prisma';

/**
 * Aggregate per-user stats used by /coverage/stats and the home screen.
 * Combines UserCoverageStats with on-the-fly computations: streak, longest
 * ride, furthest-from-home, current-year mileage.
 */
export async function getCoverageStats(userId: string) {
  const stats = await prisma.userCoverageStats.findUnique({ where: { userId } });
  const profile = await prisma.profile.findUnique({
    where: { id: userId },
    include: { homeState: { select: { id: true, name: true } } },
  });

  const totals = await prisma.$queryRaw<
    Array<{
      total_rides: number;
      longest_meters: string | null;
      current_year_meters: string | null;
      first_ride_at: Date | null;
    }>
  >`
    SELECT
      COUNT(*)::int AS total_rides,
      MAX(distance_meters)::text AS longest_meters,
      SUM(CASE WHEN extract(year FROM started_at) = extract(year FROM now()) THEN distance_meters ELSE 0 END)::text AS current_year_meters,
      MIN(started_at) AS first_ride_at
    FROM rides
    WHERE user_id = ${userId}::uuid AND deleted_at IS NULL
  `;
  const t = totals[0] ?? { total_rides: 0, longest_meters: null, current_year_meters: null, first_ride_at: null };

  // Streak: consecutive days ending today with at least one ride.
  const streakRows = await prisma.$queryRaw<Array<{ streak: number }>>`
    WITH days AS (
      SELECT DISTINCT date_trunc('day', started_at AT TIME ZONE 'UTC')::date AS d
      FROM rides
      WHERE user_id = ${userId}::uuid AND deleted_at IS NULL
    ),
    seq AS (
      SELECT d, d - (row_number() OVER (ORDER BY d DESC))::int * interval '1 day' AS grp
      FROM days
      WHERE d <= now()::date
    )
    SELECT COUNT(*)::int AS streak
    FROM seq
    WHERE grp = (SELECT grp FROM seq ORDER BY d DESC LIMIT 1)
      AND d >= now()::date - interval '365 days'
  `;
  const streakDays = streakRows[0]?.streak ?? 0;

  // States ridden = distinct states in user_ridden_segments
  const statesRidden = await prisma.$queryRaw<Array<{ n: number }>>`
    SELECT COUNT(DISTINCT state_id)::int AS n
    FROM user_ridden_segments
    WHERE user_id = ${userId}::uuid AND state_id IS NOT NULL
  `;

  // avg new roads/week over last 12 weeks
  const avgRows = await prisma.$queryRaw<Array<{ avg_meters: string | null }>>`
    WITH weekly AS (
      SELECT date_trunc('week', first_ridden_at) AS wk, SUM(length_meters) AS m
      FROM user_ridden_segments
      WHERE user_id = ${userId}::uuid
        AND first_ridden_at >= now() - interval '12 weeks'
      GROUP BY 1
    )
    SELECT AVG(m)::text AS avg_meters FROM weekly
  `;
  const avgWeeklyMeters = Number(avgRows[0]?.avg_meters ?? 0);

  // Furthest-from-home: requires home location. Use home district centroid if available.
  let furthestKm = 0;
  let furthestName = '';
  if (profile?.homeStateId) {
    const fr = await prisma.$queryRaw<Array<{ km: string; name: string | null }>>`
      WITH home AS (
        SELECT ST_Centroid(s.geom::geometry)::geography AS pt
        FROM indian_states s WHERE s.id = ${profile.homeStateId}
      ),
      farthest AS (
        SELECT r.id,
               ST_Distance(home.pt, ST_EndPoint(r.track_geom::geometry)::geography) AS dist
        FROM rides r, home
        WHERE r.user_id = ${userId}::uuid AND r.deleted_at IS NULL
        ORDER BY dist DESC NULLS LAST
        LIMIT 1
      )
      SELECT (f.dist / 1000)::text AS km, NULL::text AS name FROM farthest f
    `;
    if (fr[0]) {
      furthestKm = Math.round(Number(fr[0].km));
      furthestName = fr[0].name ?? '';
    }
  }

  return {
    total_km: Math.round((Number(stats?.totalRoadMeters ?? 0) / 1000) * 10) / 10,
    total_rides: t.total_rides,
    avg_new_roads_per_week: Math.round((avgWeeklyMeters / 1000) * 10) / 10,
    longest_ride_km: Math.round((Number(t.longest_meters ?? 0) / 1000) * 10) / 10,
    states_ridden: statesRidden[0]?.n ?? 0,
    streak_days: streakDays,
    current_year_km: Math.round((Number(t.current_year_meters ?? 0) / 1000) * 10) / 10,
    districts_claimed: stats?.districtsClaimed ?? 0,
    states_claimed: stats?.statesClaimed ?? 0,
    furthest_from_home_km: furthestKm,
    furthest_location_name: furthestName,
    home_state_name: profile?.homeState?.name ?? null,
    home_state_id: profile?.homeStateId ?? null,
  };
}

export async function getYearStats(userId: string, year: number) {
  const rows = await prisma.$queryRaw<
    Array<{
      total_meters: string;
      total_rides: number;
      longest_meters: string;
      months: Array<{ month: number; meters: string }>;
    }>
  >`
    WITH year_rides AS (
      SELECT * FROM rides
      WHERE user_id = ${userId}::uuid
        AND deleted_at IS NULL
        AND extract(year FROM started_at) = ${year}
    ),
    monthly AS (
      SELECT extract(month FROM started_at)::int AS m, SUM(distance_meters)::numeric AS meters
      FROM year_rides
      GROUP BY m
    )
    SELECT
      COALESCE(SUM(distance_meters), 0)::text AS total_meters,
      COUNT(*)::int AS total_rides,
      COALESCE(MAX(distance_meters), 0)::text AS longest_meters,
      COALESCE((
        SELECT json_agg(json_build_object('month', m, 'meters', meters::text))
        FROM monthly
      ), '[]'::json) AS months
    FROM year_rides
  `;
  const r = rows[0]!;
  const monthlyKm: Array<{ month: number; km: number }> = [];
  for (let m = 1; m <= 12; m += 1) {
    const found = (r.months as unknown as Array<{ month: number; meters: string }>).find((x) => Number(x.month) === m);
    monthlyKm.push({ month: m, km: found ? Math.round(Number(found.meters) / 100) / 10 : 0 });
  }

  const statesRidden = await prisma.$queryRaw<Array<{ n: number }>>`
    SELECT COUNT(DISTINCT seg.state_id)::int AS n
    FROM user_ridden_segments seg
    JOIN rides r ON r.id = seg.first_ride_id
    WHERE seg.user_id = ${userId}::uuid
      AND seg.state_id IS NOT NULL
      AND extract(year FROM r.started_at) = ${year}
  `;

  const stateCoverage = await prisma.$queryRaw<Array<{ state_name: string; pct: string }>>`
    SELECT s.name AS state_name,
           (COALESCE(SUM(seg.length_meters), 0) / NULLIF(s.total_road_km * 1000, 0) * 100)::text AS pct
    FROM indian_states s
    JOIN user_ridden_segments seg ON seg.state_id = s.id AND seg.user_id = ${userId}::uuid
    GROUP BY s.id, s.name, s.total_road_km
    HAVING COALESCE(SUM(seg.length_meters), 0) > 0
    ORDER BY pct DESC NULLS LAST
    LIMIT 10
  `;

  // Iconic routes touched: routes whose geom intersects any of user's rides this year.
  const iconicTouched = await prisma.$queryRaw<Array<{ n: number }>>`
    SELECT COUNT(DISTINCT ir.id)::int AS n
    FROM iconic_routes ir
    JOIN rides r ON r.user_id = ${userId}::uuid AND r.deleted_at IS NULL
      AND extract(year FROM r.started_at) = ${year}
    WHERE ST_DWithin(ir.geom, r.track_geom, 200)
  `;

  // weeks with rides: for avg new roads / week
  const weeklyAvg = await prisma.$queryRaw<Array<{ avg_meters: string | null }>>`
    WITH weekly AS (
      SELECT date_trunc('week', s.first_ridden_at) AS wk, SUM(s.length_meters) AS m
      FROM user_ridden_segments s
      JOIN rides r ON r.id = s.first_ride_id
      WHERE s.user_id = ${userId}::uuid
        AND extract(year FROM r.started_at) = ${year}
      GROUP BY 1
    )
    SELECT AVG(m)::text AS avg_meters FROM weekly
  `;

  return {
    year,
    total_km: Math.round(Number(r.total_meters) / 100) / 10,
    total_rides: r.total_rides,
    new_roads_per_week_avg: Math.round((Number(weeklyAvg[0]?.avg_meters ?? 0) / 1000) * 10) / 10,
    iconic_routes_touched: iconicTouched[0]?.n ?? 0,
    states_ridden: statesRidden[0]?.n ?? 0,
    longest_ride_km: Math.round(Number(r.longest_meters) / 100) / 10,
    state_coverage: stateCoverage.map((s) => ({
      state_name: s.state_name,
      coverage_percent: Math.round(Number(s.pct ?? 0) * 100) / 100,
    })),
    monthly_km: monthlyKm,
  };
}
