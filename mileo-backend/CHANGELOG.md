# RoadClaim backend — CHANGELOG

## 0.1.0 — initial scaffold (2026-05-20)

End-to-end backend for the RoadClaim MVP.

### Database
- Prisma schema covering profiles, rides, ride_photos, user_ridden_segments,
  user_claimed_districts/states, user_coverage_stats, strava_connections,
  activity_feed, plus India state/district master tables.
- Raw-SQL migration adds PostGIS geography columns, GIST indexes, hot-path
  BTREE indexes, and RLS policies (public read on social tables,
  owner-only on private data).

### Services / domain logic
- `ride.service` — create ride (with PostGIS LineString + simplified track
  + bounds), list with cursor pagination, fetch detail (joins photos +
  claims + new-road-meters), soft-delete with claim reassignment.
- `map-matching.service` — chunks tracks to 100-point batches, calls
  Mapbox Map Matching, dedupes by OSM way ID, upserts segments (idempotent).
- `territory.service` — detects newly entered districts/states from
  intersection with the track, inserts claims, increments rarity counters,
  emits activity-feed entries (including `rare_claim` for uncharted/rare).
- `coverage.service` — full coverage-score formula
  (road × class multipliers + rarity bonuses + depth bonuses ×
  4-week consistency multiplier), per-state and per-district coverage
  breakdowns, percentile-in-state.
- `photo.service` — time-window + 200m proximity matching, sharp-based
  thumbnail generation, Supabase Storage upload, bulk match across rides.
- `strava.service` — OAuth (HMAC-signed state) + token refresh +
  encrypted-at-rest tokens + paginated import with stream-to-LineString
  conversion + idempotent ON CONFLICT inserts.
- `gpx.service` — parse `.gpx` with fast-xml-parser, normalize to track
  + ride record.
- `weather.service` — fetch Open-Meteo historical for the ride's first
  GPS point and persist `{ temp_c, condition, wind_kmh }`.
- `feed.service` — last-N activity entries for a state, joined to profile.
- `map.service` — bbox-filtered FeatureCollections for segments and
  territories with zoom-aware simplification + in-memory cache (5 min TTL).
- `profile.service` — me / public lookup / update.

### Background jobs (pg-boss)
- `process-ride` (5 workers): mark matching → Mapbox → segment upsert →
  territory claim → stats persist → mark complete.
- `strava-sync` (2 workers): page activities, filter to ride types,
  enqueue per-ride processing.
- `enrich-weather` (3 workers): fetch + store weather.
- `rebuild-stats` (2 workers): re-persist `user_coverage_stats`.

### HTTP
- Express 4 server with structured pino logging, CORS allowlist,
  global rate limiting + stricter limits on `/strava/*` and ride uploads.
- JWT auth middleware verifying Supabase HS256 tokens.
- zod request validation; ApiError + global error handler with Sentry
  reporting in production.
- All routes from the spec are wired and end-to-end functional.

### Scripts
- `seed-boundaries.ts` — pulls India States + Districts GeoJSON from
  `INDIAN-SHAPEFILES` (CC0), `ST_MakeValid`s before insert, falls back to
  spatial containment if state name doesn't match.
- `compute-road-totals.ts` — sets `total_road_km` per state from a
  hand-curated lookup, distributes to districts by area.
- `rebuild-stats.ts` — recomputes coverage stats for every user.

### Deployment + DX
- `render.yaml` for one-click Render deploys (free tier).
- Health endpoint at `/api/v1/health`.
- `.env.example` documents every required variable.

### Tests
- `geo` utilities, `territory.rarityFromClaimCount`, encryption
  round-trip + tamper rejection, GPX parser (with two fixture files).
- Run with `npm test`.
