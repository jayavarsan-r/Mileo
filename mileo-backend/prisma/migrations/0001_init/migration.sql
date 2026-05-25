-- RoadClaim initial migration
-- Idempotent where possible. Run AFTER `CREATE EXTENSION IF NOT EXISTS postgis;`
-- (Prisma will create the postgis extension via the previewFeatures flag.)

CREATE EXTENSION IF NOT EXISTS postgis;

-- =====================================================================
-- profiles
-- =====================================================================
CREATE TABLE IF NOT EXISTS "profiles" (
  "id"               uuid PRIMARY KEY,
  "username"         text NOT NULL UNIQUE,
  "display_name"     text NOT NULL,
  "home_city"        text,
  "home_state_id"    int,
  "conquest_color"   text NOT NULL DEFAULT '#FF6B35',
  "vehicle_types"    text[] NOT NULL DEFAULT ARRAY[]::text[],
  "bio"              text,
  "avatar_url"       text,
  "created_at"       timestamptz NOT NULL DEFAULT now(),
  "updated_at"       timestamptz NOT NULL DEFAULT now()
);

-- =====================================================================
-- indian_states
-- =====================================================================
CREATE TABLE IF NOT EXISTS "indian_states" (
  "id"            serial PRIMARY KEY,
  "name"          text NOT NULL,
  "iso_code"      text NOT NULL UNIQUE,
  "geom"          geography(MultiPolygon, 4326),
  "total_road_km" numeric(12, 2),
  "created_at"    timestamptz NOT NULL DEFAULT now()
);

-- =====================================================================
-- indian_districts
-- =====================================================================
CREATE TABLE IF NOT EXISTS "indian_districts" (
  "id"            serial PRIMARY KEY,
  "state_id"      int NOT NULL REFERENCES "indian_states"("id"),
  "name"          text NOT NULL,
  "geom"          geography(MultiPolygon, 4326),
  "total_road_km" numeric(12, 2),
  "total_claims"  int NOT NULL DEFAULT 0,
  "created_at"    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT indian_districts_state_name_uq UNIQUE ("state_id", "name")
);

ALTER TABLE "profiles"
  ADD CONSTRAINT profiles_home_state_id_fkey
  FOREIGN KEY ("home_state_id") REFERENCES "indian_states"("id");

-- =====================================================================
-- rides
-- =====================================================================
CREATE TABLE IF NOT EXISTS "rides" (
  "id"                 uuid PRIMARY KEY,
  "user_id"            uuid NOT NULL REFERENCES "profiles"("id") ON DELETE CASCADE,
  "source"             text NOT NULL,
  "external_id"        text,
  "started_at"         timestamptz NOT NULL,
  "ended_at"           timestamptz NOT NULL,
  "distance_meters"    numeric(12, 2) NOT NULL,
  "duration_seconds"   int NOT NULL,
  "moving_seconds"     int NOT NULL,
  "max_speed_kmh"      numeric(6, 2),
  "avg_speed_kmh"      numeric(6, 2),
  "elevation_gain_m"   numeric(8, 2),
  "elevation_loss_m"   numeric(8, 2),
  "vehicle_type"       text NOT NULL,
  "track_geom"         geography(LineString, 4326),
  "track_simplified"   geography(LineString, 4326),
  "bounds"             geography(Polygon, 4326),
  "weather"            jsonb,
  "processing_status"  text NOT NULL DEFAULT 'pending',
  "processing_error"   text,
  "deleted_at"         timestamptz,
  "created_at"         timestamptz NOT NULL DEFAULT now()
);

-- Unique on (user, source, external_id) only when external_id is set
CREATE UNIQUE INDEX IF NOT EXISTS rides_user_source_external_uq
  ON "rides"("user_id", "source", "external_id")
  WHERE "external_id" IS NOT NULL;

CREATE INDEX IF NOT EXISTS rides_user_started_idx ON "rides" ("user_id", "started_at" DESC);
CREATE INDEX IF NOT EXISTS rides_track_geom_gix ON "rides" USING GIST ("track_geom");
CREATE INDEX IF NOT EXISTS rides_bounds_gix ON "rides" USING GIST ("bounds");

-- =====================================================================
-- ride_photos
-- =====================================================================
CREATE TABLE IF NOT EXISTS "ride_photos" (
  "id"             uuid PRIMARY KEY,
  "ride_id"        uuid NOT NULL REFERENCES "rides"("id") ON DELETE CASCADE,
  "user_id"        uuid NOT NULL REFERENCES "profiles"("id") ON DELETE CASCADE,
  "storage_path"   text NOT NULL,
  "thumb_path"     text,
  "taken_at"       timestamptz NOT NULL,
  "location"       geography(Point, 4326),
  "sequence_index" int NOT NULL,
  "width"          int NOT NULL,
  "height"         int NOT NULL,
  "created_at"     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ride_photos_ride_idx ON "ride_photos" ("ride_id", "sequence_index");
CREATE INDEX IF NOT EXISTS ride_photos_location_gix ON "ride_photos" USING GIST ("location");

-- =====================================================================
-- user_ridden_segments
-- =====================================================================
CREATE TABLE IF NOT EXISTS "user_ridden_segments" (
  "id"               uuid PRIMARY KEY,
  "user_id"          uuid NOT NULL REFERENCES "profiles"("id") ON DELETE CASCADE,
  "osm_way_id"       bigint NOT NULL,
  "district_id"      int REFERENCES "indian_districts"("id"),
  "state_id"         int REFERENCES "indian_states"("id"),
  "geom"             geography(LineString, 4326),
  "length_meters"    numeric(12, 2) NOT NULL,
  "first_ridden_at"  timestamptz NOT NULL,
  "first_ride_id"    uuid NOT NULL REFERENCES "rides"("id"),
  "ride_count"       int NOT NULL DEFAULT 1,
  "road_class"       text,
  CONSTRAINT user_ridden_segments_user_way_uq UNIQUE ("user_id", "osm_way_id")
);
CREATE INDEX IF NOT EXISTS user_ridden_segments_user_idx ON "user_ridden_segments" ("user_id");
CREATE INDEX IF NOT EXISTS user_ridden_segments_district_idx ON "user_ridden_segments" ("user_id", "district_id");
CREATE INDEX IF NOT EXISTS user_ridden_segments_geom_gix ON "user_ridden_segments" USING GIST ("geom");

-- =====================================================================
-- user_claimed_districts
-- =====================================================================
CREATE TABLE IF NOT EXISTS "user_claimed_districts" (
  "id"                uuid PRIMARY KEY,
  "user_id"           uuid NOT NULL REFERENCES "profiles"("id") ON DELETE CASCADE,
  "district_id"       int NOT NULL REFERENCES "indian_districts"("id"),
  "first_claimed_at"  timestamptz NOT NULL,
  "first_ride_id"     uuid NOT NULL REFERENCES "rides"("id"),
  "rarity_at_claim"   text NOT NULL,
  CONSTRAINT user_claimed_districts_user_district_uq UNIQUE ("user_id", "district_id")
);
CREATE INDEX IF NOT EXISTS user_claimed_districts_user_idx ON "user_claimed_districts" ("user_id");

-- =====================================================================
-- user_claimed_states
-- =====================================================================
CREATE TABLE IF NOT EXISTS "user_claimed_states" (
  "id"                uuid PRIMARY KEY,
  "user_id"           uuid NOT NULL REFERENCES "profiles"("id") ON DELETE CASCADE,
  "state_id"          int NOT NULL REFERENCES "indian_states"("id"),
  "first_claimed_at"  timestamptz NOT NULL,
  "first_ride_id"     uuid NOT NULL REFERENCES "rides"("id"),
  "rarity_at_claim"   text NOT NULL,
  CONSTRAINT user_claimed_states_user_state_uq UNIQUE ("user_id", "state_id")
);

-- =====================================================================
-- user_coverage_stats
-- =====================================================================
CREATE TABLE IF NOT EXISTS "user_coverage_stats" (
  "user_id"              uuid PRIMARY KEY REFERENCES "profiles"("id") ON DELETE CASCADE,
  "total_road_meters"    numeric(14, 2) NOT NULL DEFAULT 0,
  "total_rides"          int NOT NULL DEFAULT 0,
  "districts_claimed"    int NOT NULL DEFAULT 0,
  "states_claimed"       int NOT NULL DEFAULT 0,
  "uncharted_claims"     int NOT NULL DEFAULT 0,
  "rare_claims"          int NOT NULL DEFAULT 0,
  "coverage_score"       int NOT NULL DEFAULT 0,
  "last_calculated_at"   timestamptz NOT NULL DEFAULT now()
);

-- =====================================================================
-- strava_connections
-- =====================================================================
CREATE TABLE IF NOT EXISTS "strava_connections" (
  "id"                uuid PRIMARY KEY,
  "user_id"           uuid NOT NULL UNIQUE REFERENCES "profiles"("id") ON DELETE CASCADE,
  "athlete_id"        bigint NOT NULL,
  "access_token"      text NOT NULL,
  "refresh_token"     text NOT NULL,
  "token_expires_at"  timestamptz NOT NULL,
  "last_synced_at"    timestamptz,
  "total_imported"    int NOT NULL DEFAULT 0,
  "sync_status"       text NOT NULL DEFAULT 'idle',
  "created_at"        timestamptz NOT NULL DEFAULT now()
);

-- =====================================================================
-- activity_feed
-- =====================================================================
CREATE TABLE IF NOT EXISTS "activity_feed" (
  "id"           uuid PRIMARY KEY,
  "user_id"      uuid NOT NULL REFERENCES "profiles"("id") ON DELETE CASCADE,
  "action_type"  text NOT NULL,
  "metadata"     jsonb NOT NULL,
  "state_id"     int REFERENCES "indian_states"("id"),
  "created_at"   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS activity_feed_state_created_idx ON "activity_feed" ("state_id", "created_at" DESC);

-- =====================================================================
-- Spatial indexes for master geometry
-- =====================================================================
CREATE INDEX IF NOT EXISTS indian_states_geom_gix ON "indian_states" USING GIST ("geom");
CREATE INDEX IF NOT EXISTS indian_districts_geom_gix ON "indian_districts" USING GIST ("geom");

-- =====================================================================
-- Row Level Security
--
-- These policies assume Supabase Auth populates auth.uid() with the user's
-- profile id. The API uses the service-role key so RLS does not interfere
-- with server-side processing; mobile clients hit Supabase Auth directly
-- via the Supabase JS SDK for some reads.
-- =====================================================================
ALTER TABLE "profiles"               ENABLE ROW LEVEL SECURITY;
ALTER TABLE "rides"                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ride_photos"            ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_ridden_segments"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_claimed_districts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_claimed_states"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_coverage_stats"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE "strava_connections"     ENABLE ROW LEVEL SECURITY;
ALTER TABLE "activity_feed"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE "indian_states"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE "indian_districts"       ENABLE ROW LEVEL SECURITY;

-- Public read on profiles, claims, coverage stats — these power the social layer.
CREATE POLICY "profiles_public_read"               ON "profiles"               FOR SELECT USING (true);
CREATE POLICY "user_claimed_districts_public_read" ON "user_claimed_districts" FOR SELECT USING (true);
CREATE POLICY "user_claimed_states_public_read"    ON "user_claimed_states"    FOR SELECT USING (true);
CREATE POLICY "user_coverage_stats_public_read"    ON "user_coverage_stats"    FOR SELECT USING (true);
CREATE POLICY "indian_states_public_read"          ON "indian_states"          FOR SELECT USING (true);
CREATE POLICY "indian_districts_public_read"       ON "indian_districts"       FOR SELECT USING (true);
CREATE POLICY "activity_feed_public_read"          ON "activity_feed"          FOR SELECT USING (true);

-- Owner-only reads on private data.
CREATE POLICY "rides_owner_read"            ON "rides"                FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "ride_photos_owner_read"      ON "ride_photos"          FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "user_ridden_segments_owner"  ON "user_ridden_segments" FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "strava_owner_read"           ON "strava_connections"   FOR SELECT USING (auth.uid() = user_id);

-- Writes are restricted to the owning user. The API uses service-role
-- credentials so it bypasses these policies; they exist to protect the DB
-- from direct client-side writes via the anon key.
CREATE POLICY "profiles_owner_write" ON "profiles"
  FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "rides_owner_write" ON "rides"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "ride_photos_owner_write" ON "ride_photos"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "user_ridden_segments_owner_write" ON "user_ridden_segments"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "user_claimed_districts_owner_write" ON "user_claimed_districts"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "user_claimed_states_owner_write" ON "user_claimed_states"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "user_coverage_stats_owner_write" ON "user_coverage_stats"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "strava_owner_write" ON "strava_connections"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "activity_feed_owner_write" ON "activity_feed"
  FOR INSERT WITH CHECK (auth.uid() = user_id);
