-- Iconic routes (Spiti, Manali-Leh, ECR, Coorg, Western Ghats, etc.)
CREATE TABLE IF NOT EXISTS "iconic_routes" (
  "id"                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "slug"                TEXT NOT NULL UNIQUE,
  "name"                TEXT NOT NULL,
  "description"         TEXT,
  "total_distance_km"   NUMERIC(10, 2) NOT NULL DEFAULT 0,
  "cover_image_url"     TEXT,
  "difficulty"          TEXT NOT NULL DEFAULT 'moderate',
  "region"              TEXT NOT NULL DEFAULT 'India',
  "geom"                geography(LineString, 4326),
  "completions_count"   INTEGER NOT NULL DEFAULT 0,
  "created_at"          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "iconic_routes_geom_idx" ON "iconic_routes" USING GIST ("geom");

CREATE TABLE IF NOT EXISTS "iconic_route_segments" (
  "id"               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "route_id"         UUID NOT NULL REFERENCES "iconic_routes"("id") ON DELETE CASCADE,
  "sequence_index"   INTEGER NOT NULL,
  "from_name"        TEXT NOT NULL,
  "to_name"          TEXT NOT NULL,
  "from_lat"         DOUBLE PRECISION,
  "from_lng"         DOUBLE PRECISION,
  "to_lat"           DOUBLE PRECISION,
  "to_lng"           DOUBLE PRECISION,
  "distance_km"      NUMERIC(10, 2) NOT NULL,
  "geom"             geography(LineString, 4326),
  UNIQUE ("route_id", "sequence_index")
);

CREATE INDEX IF NOT EXISTS "iconic_route_segments_route_idx" ON "iconic_route_segments" ("route_id");
CREATE INDEX IF NOT EXISTS "iconic_route_segments_geom_idx" ON "iconic_route_segments" USING GIST ("geom");

-- Places (POIs) — towns, viewpoints, temples etc.
CREATE TABLE IF NOT EXISTS "iconic_places" (
  "id"          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name"        TEXT NOT NULL,
  "area"        TEXT,
  "type"        TEXT NOT NULL DEFAULT 'town',
  "lat"         DOUBLE PRECISION NOT NULL,
  "lng"         DOUBLE PRECISION NOT NULL,
  "image_url"   TEXT,
  "district_id" INTEGER REFERENCES "indian_districts"("id"),
  "location"    geography(Point, 4326),
  "created_at"  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "iconic_places_location_idx" ON "iconic_places" USING GIST ("location");
CREATE INDEX IF NOT EXISTS "iconic_places_district_idx" ON "iconic_places" ("district_id");

-- Reels — auto-generated shareable cards per ride.
CREATE TABLE IF NOT EXISTS "reels" (
  "id"             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id"        UUID NOT NULL REFERENCES "profiles"("id") ON DELETE CASCADE,
  "ride_id"        UUID NOT NULL UNIQUE REFERENCES "rides"("id") ON DELETE CASCADE,
  "title"          TEXT NOT NULL,
  "date_label"     TEXT NOT NULL,
  "status"         TEXT NOT NULL DEFAULT 'completed',
  "thumbnail_url"  TEXT,
  "route_summary"  TEXT,
  "share_token"    TEXT NOT NULL UNIQUE,
  "created_at"     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "reels_user_created_idx" ON "reels" ("user_id", "created_at" DESC);
