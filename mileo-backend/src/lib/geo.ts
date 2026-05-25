// Geometry utilities — pure functions, no DB.

export type Coord2 = [number, number]; // [lng, lat]
export type Coord4 = [number, number, number?, number?]; // [lng, lat, elevation?, timestamp?]

export interface BBox {
  minLng: number;
  minLat: number;
  maxLng: number;
  maxLat: number;
}

/** Haversine distance in meters between two [lng, lat] points. */
export function haversineMeters(a: Coord2, b: Coord2): number {
  const R = 6_371_000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Total length in meters along a sequence of [lng, lat] points. */
export function lineLengthMeters(coords: ReadonlyArray<Coord2 | Coord4>): number {
  let total = 0;
  for (let i = 1; i < coords.length; i += 1) {
    const a = coords[i - 1]!;
    const b = coords[i]!;
    total += haversineMeters([a[0], a[1]], [b[0], b[1]]);
  }
  return total;
}

/** Bounding box of a polyline. */
export function bboxOf(coords: ReadonlyArray<Coord2 | Coord4>): BBox {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  for (const c of coords) {
    if (c[0] < minLng) minLng = c[0];
    if (c[0] > maxLng) maxLng = c[0];
    if (c[1] < minLat) minLat = c[1];
    if (c[1] > maxLat) maxLat = c[1];
  }
  return { minLng, minLat, maxLng, maxLat };
}

/** Build a WKT LINESTRING from coords (2D — discards elevation/time). */
export function toWktLineString(coords: ReadonlyArray<Coord2 | Coord4>): string {
  const inner = coords.map((c) => `${c[0]} ${c[1]}`).join(', ');
  return `LINESTRING(${inner})`;
}

/** Build a WKT POLYGON for the bounding box. */
export function bboxToWktPolygon(b: BBox): string {
  const { minLng, minLat, maxLng, maxLat } = b;
  return (
    `POLYGON((${minLng} ${minLat}, ${maxLng} ${minLat}, ${maxLng} ${maxLat}, ` +
    `${minLng} ${maxLat}, ${minLng} ${minLat}))`
  );
}

/** Chunk an array into sub-arrays of at most `size` items, overlapping by 1 if requested. */
export function chunk<T>(arr: ReadonlyArray<T>, size: number, overlap = 0): T[][] {
  if (size <= 0) throw new Error('chunk size must be > 0');
  const out: T[][] = [];
  const step = Math.max(1, size - overlap);
  for (let i = 0; i < arr.length; i += step) {
    out.push(arr.slice(i, i + size));
    if (i + size >= arr.length) break;
  }
  return out;
}

/** Compute moving time in seconds: only segments where speed > 1 m/s count. */
export function computeMovingSeconds(track: ReadonlyArray<Coord4>): number {
  let moving = 0;
  for (let i = 1; i < track.length; i += 1) {
    const a = track[i - 1]!;
    const b = track[i]!;
    const t0 = a[3];
    const t1 = b[3];
    if (t0 === undefined || t1 === undefined) continue;
    const dt = t1 - t0;
    if (dt <= 0) continue;
    const dist = haversineMeters([a[0], a[1]], [b[0], b[1]]);
    if (dist / dt > 1) moving += dt;
  }
  return Math.round(moving);
}

/** Compute max speed in km/h from timestamps. */
export function computeMaxSpeedKmh(track: ReadonlyArray<Coord4>): number {
  let max = 0;
  for (let i = 1; i < track.length; i += 1) {
    const a = track[i - 1]!;
    const b = track[i]!;
    const t0 = a[3];
    const t1 = b[3];
    if (t0 === undefined || t1 === undefined) continue;
    const dt = t1 - t0;
    if (dt <= 0) continue;
    const dist = haversineMeters([a[0], a[1]], [b[0], b[1]]);
    const kmh = (dist / dt) * 3.6;
    if (kmh > max) max = kmh;
  }
  return Math.round(max * 100) / 100;
}

/** Elevation gain/loss in meters from a Coord4 array (third element is elevation). */
export function computeElevation(track: ReadonlyArray<Coord4>): { gain: number; loss: number } {
  let gain = 0;
  let loss = 0;
  for (let i = 1; i < track.length; i += 1) {
    const prev = track[i - 1]?.[2];
    const cur = track[i]?.[2];
    if (prev === undefined || cur === undefined) continue;
    const d = cur - prev;
    if (d > 0) gain += d;
    else loss -= d;
  }
  return { gain: Math.round(gain), loss: Math.round(loss) };
}
