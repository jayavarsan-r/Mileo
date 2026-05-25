# RoadClaim Backend

The backend for **RoadClaim** — a ride-tracking and territorial-conquest app
for motorcycle and bicycle riders in India. Riders auto-record rides, watch
their ridden roads glow on a map, claim districts and states as territory,
and import their full Strava history. This service powers all of that.

## Tech

- Node.js 20 + TypeScript (strict)
- Express 4
- Supabase Postgres with PostGIS + Supabase Auth (JWT) + Supabase Storage
- Prisma ORM (with raw SQL for PostGIS-typed columns)
- `pg-boss` for background jobs (re-uses the Postgres connection — no Redis)
- Mapbox Map Matching API for snapping GPS to OSM ways
- Open-Meteo Historical for weather enrichment
- PostHog (analytics) + Sentry (errors)
- Deploys to Render.com free tier

## Prerequisites

- Node.js 20+ and npm
- A Supabase project (free tier is fine)
- A Mapbox account with an access token
- A Strava API application (client id + secret + redirect URI)

## Setup

```bash
git clone <this repo>
cd roadclaim-backend
npm install

# 1. Enable the PostGIS extension in your Supabase project
#    (Database -> Extensions -> postgis), then create a Storage bucket
#    named `ride-photos` (public read OK; writes go via service role).

# 2. Fill in env vars
cp .env.example .env
# Edit .env — see the comments there. The encryption key must be a 32-byte hex string:
#   openssl rand -hex 32

# 3. Apply migrations
npx prisma migrate deploy

# 4. Generate the Prisma client
npx prisma generate

# 5. Load India boundary data
npm run seed:boundaries
npm run compute:roads   # populates approximate per-district road totals

# 6. Run in dev
npm run dev
```

The API listens on `http://localhost:8080`. All routes live under `/api/v1`.

## API endpoints (summary)

| Method | Path | Description |
|---|---|---|
| GET    | /api/v1/health                            | Health check (db + queue) |
| POST   | /api/v1/rides                             | Upload a finished ride |
| GET    | /api/v1/rides                             | List user's rides (cursor pagination) |
| GET    | /api/v1/rides/:id                         | Ride detail with photos + claims |
| DELETE | /api/v1/rides/:id                         | Soft-delete a ride |
| POST   | /api/v1/rides/:rideId/photos              | Batch-attach photos |
| DELETE | /api/v1/rides/:rideId/photos/:photoId     | Remove a photo |
| POST   | /api/v1/photos/match-bulk                 | Match photos across all rides |
| GET    | /api/v1/map/segments                      | Ridden segments in bbox |
| GET    | /api/v1/map/territories                   | Claimed districts/states in bbox |
| GET    | /api/v1/map/profile-thumbnail             | Full-extent thumbnail data |
| GET    | /api/v1/coverage/score                    | Score with component breakdown |
| GET    | /api/v1/coverage/by-state                 | Per-state coverage |
| GET    | /api/v1/coverage/by-district?state_id=    | Per-district coverage |
| GET    | /api/v1/profile/me                        | Current user profile |
| PUT    | /api/v1/profile/me                        | Update profile |
| GET    | /api/v1/profile/:username                 | Public profile |
| GET    | /api/v1/strava/auth-url                   | Build Strava OAuth url |
| POST   | /api/v1/strava/connect                    | Exchange code for tokens |
| POST   | /api/v1/strava/sync                       | Enqueue sync |
| GET    | /api/v1/strava/sync-status                | Current sync progress |
| DELETE | /api/v1/strava/disconnect                 | Drop the connection |
| POST   | /api/v1/import/gpx                        | Import one or more .gpx files |
| GET    | /api/v1/feed/ticker?state_id=             | Recent claim activity |

All responses follow the envelope:

```json
{ "data": <payload>, "error": null }
```

All authenticated routes require an `Authorization: Bearer <supabase_jwt>`
header. The JWT is verified server-side using `SUPABASE_JWT_SECRET`.

## Background jobs

Workers run in the same Node process via `pg-boss`. The queues are:

- `process-ride` — Mapbox map-match → upsert segments → claim territories → recompute stats
- `strava-sync` — paginate athlete activities, import new ones
- `enrich-weather` — fetch Open-Meteo historical weather for the start point
- `rebuild-stats` — recompute `user_coverage_stats` (used after ride deletion)

## Coverage score

```
road_score      = Σ length × road_class_multiplier
territory_bonus = Σ rarity_bonus[district.rarity_at_claim]
depth_bonus     = Σ threshold bonus per district coverage %
consistency_x   = 1.1 if at least 1 ride in each of last 4 weeks else 1.0
score           = round((road_score / 1000) + territory_bonus + depth_bonus) × consistency_x
```

See `src/services/coverage.service.ts` for the implementation and
`src/services/territory.service.ts` for the rarity tiers
(`uncharted` < 10 claims, `rare` < 50, `explored` < 500, `common` ≥ 500).

## Deployment (Render.com)

`render.yaml` declares a single free-tier web service.

1. Push this repo to GitHub
2. In Render, create a new Web Service from the repo (it will pick up
   `render.yaml`)
3. Fill in every env var marked `sync: false` from the dashboard
4. Render will run `npm install && npx prisma generate && npm run build`
   on each deploy, then `npm run start:prod`
5. Health check path is `/api/v1/health`

**Free tier caveat:** the service spins down after ~15 minutes of inactivity
and the first request after spin-down takes ~30 seconds. The mobile app
should display a friendly loading state on cold start.

## Cost monitoring

- **Mapbox**: track usage at <https://account.mapbox.com/statistics>. Free
  tier is 100k map-matching requests/month; each ride uses
  `ceil(track_points / 100)` requests.
- **Supabase**: <https://supabase.com/dashboard/project/_/usage> for DB,
  storage, and bandwidth.
- **Strava**: 200 req/15min and 2000/day per app. The sync job paces itself
  with 1-second delays between activity streams.

## Known MVP limitations

- District-level `total_road_km` is approximated by area-weighting state
  totals from `compute-road-totals.ts`. A future job will pull real road
  lengths from OSM per district.
- The percentile-in-state ranking only counts users whose `home_state_id`
  matches; users without a home state set are excluded.
- `consistency_multiplier` requires at least one ride in **each** of the
  last 4 calendar weeks — a rider who took a single week off loses the boost.
- We soft-delete rides (`deleted_at`); a separate cleanup job to hard-delete
  rows older than 30 days is not yet scheduled in `render.yaml`. Add a
  cron-style worker job when needed.

## Tests

```
npm test
```

Vitest runs `tests/*.test.ts`. Coverage:
- `geo` utilities (haversine, length, bbox, chunking, speed/elevation)
- `territory.rarityFromClaimCount`
- `encryption` round-trip + tamper rejection
- `gpx-parser` against fixture files
