// Response shapes for the Mileo backend. Field names mirror what the
// backend actually returns (mixed camel/snake — we keep them honest).

export interface AuthedProfile {
  id: string;
  email: string | null;
  username?: string;
  displayName?: string;
  homeCity?: string | null;
  homeStateId?: number | null;
  vehicleTypes?: string[];
  excitements?: string[];
  bio?: string | null;
  avatarUrl?: string | null;
  conquestColor?: string;
  coverageStats?: {
    totalRoadMeters: string | number;
    totalRides: number;
    districtsClaimed: number;
    statesClaimed: number;
    coverageScore: number;
  } | null;
  homeState?: { id: number; name: string } | null;
  createdAt?: string;
  profileComplete?: boolean;
}

export interface CoverageScore {
  total_score: number;
  components: {
    road_kilometers: number;
    territory_bonus: number;
    depth_bonus: number;
    consistency_multiplier_active: boolean;
  };
  percentile_in_state: number | null;
}

export interface CoverageStats {
  total_km: number;
  total_rides: number;
  avg_new_roads_per_week: number;
  longest_ride_km: number;
  states_ridden: number;
  streak_days: number;
  current_year_km: number;
  districts_claimed: number;
  states_claimed: number;
  furthest_from_home_km: number;
  furthest_location_name: string;
  home_state_name: string | null;
  home_state_id: number | null;
}

export interface CoverageByState {
  state_id: number;
  state_name: string;
  ridden_meters: number;
  total_meters: number;
  pct: number;
}

export interface YearStats {
  year: number;
  total_km: number;
  total_rides: number;
  new_roads_per_week_avg: number;
  iconic_routes_touched: number;
  states_ridden: number;
  longest_ride_km: number;
  state_coverage: Array<{ state_name: string; coverage_percent: number }>;
  monthly_km: Array<{ month: number; km: number }>;
}

export interface RideListItem {
  id: string;
  user_id: string;
  source: string;
  started_at: string;
  ended_at: string;
  distance_meters: string;
  duration_seconds: number;
  max_speed_kmh: string | null;
  elevation_gain_m: string | null;
  vehicle_type: string;
  processing_status: string;
  created_at: string;
  track_simplified_geojson: GeoJSON.LineString | null;
}

export interface RidesPage {
  rides: RideListItem[];
  next_cursor: string | null;
}

export interface RideDetail {
  ride: RideListItem & {
    weather: { temp_c: number; condition: string; wind_kmh: number } | null;
    new_road_meters: string;
  };
  photos: Array<{
    id: string;
    storagePath: string;
    thumbPath: string | null;
    takenAt: string;
    width: number;
    height: number;
    sequenceIndex: number;
  }>;
  claimedDistricts: Array<{
    district: { id: number; name: string; stateId: number };
    firstClaimedAt: string;
    rarityAtClaim: string;
  }>;
  claimedStates: Array<{
    state: { id: number; name: string };
    firstClaimedAt: string;
    rarityAtClaim: string;
  }>;
}

export interface MapSegmentsFC extends GeoJSON.FeatureCollection<GeoJSON.LineString, {
  osm_way_id: string;
  road_class: string | null;
  ride_count: number;
}> {}

export interface MapTerritoriesFC extends GeoJSON.FeatureCollection<GeoJSON.MultiPolygon, {
  kind: 'district' | 'state';
  district_id?: number;
  state_id?: number;
  name: string;
  rarity: string;
  first_claimed_at: string;
}> {}

export interface IconicRouteListItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  total_distance_km: number;
  user_completion_percent: number;
  user_km_covered: number;
  cover_image_url: string;
  difficulty: 'easy' | 'moderate' | 'hard';
  region: string;
}

export interface IconicRouteDetail extends IconicRouteListItem {
  completions_count: number;
  segments: Array<{
    id: string;
    sequence_index: number;
    from: string;
    to: string;
    from_lat: number | null;
    from_lng: number | null;
    to_lat: number | null;
    to_lng: number | null;
    distance_km: number;
    user_covered: boolean;
    user_km_covered: number;
    geojson: GeoJSON.LineString | null;
  }>;
  places_to_explore: Array<{
    id: string;
    name: string;
    type: string;
    lat: number;
    lng: number;
  }>;
}

export interface MicroExploration {
  district_id?: number;
  district_name: string;
  coverage_percent: number;
  new_places_this_month: number;
  unvisited_places: Array<{
    id: string;
    name: string;
    area: string;
    lat: number;
    lng: number;
    image_url: string | null;
  }>;
}

export interface NearbyPlace {
  id: string;
  name: string;
  area: string;
  type: string;
  lat: number;
  lng: number;
  image_url: string | null;
  distance_from_user_km: number;
  user_visited: boolean;
}

export interface ReelCard {
  id: string;
  ride_id: string;
  title: string;
  date_label: string;
  stats: { km: number; days: number; places: number; districts: number };
  status: 'live' | 'completed' | 'planned';
  thumbnail_url: string | null;
  created_at: string;
}

export interface ReelDetail extends ReelCard {
  route_summary: string;
  share_url: string;
  photos: Array<{ url: string; thumbnail_url: string; taken_at: string }>;
}

export interface StravaSyncStatus {
  status: 'idle' | 'syncing' | 'complete' | 'failed';
  total?: number;
  processed?: number;
  last_synced_at?: string | null;
}

export interface TickerEntry {
  id: string;
  display_name: string;
  action_type: string;
  metadata: Record<string, unknown>;
  created_at: string;
  relative_time: string;
}
