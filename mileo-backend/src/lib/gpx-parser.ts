import { XMLParser } from 'fast-xml-parser';
import type { Coord4 } from './geo';

export interface ParsedGpx {
  name: string;
  startedAt: Date;
  endedAt: Date;
  track: Coord4[];
}

interface GpxTrkpt {
  '@_lat': string;
  '@_lon': string;
  ele?: string | number;
  time?: string;
}

interface GpxFile {
  gpx?: {
    trk?:
      | {
          name?: string;
          trkseg?: { trkpt: GpxTrkpt | GpxTrkpt[] } | Array<{ trkpt: GpxTrkpt | GpxTrkpt[] }>;
        }
      | Array<{
          name?: string;
          trkseg?: { trkpt: GpxTrkpt | GpxTrkpt[] } | Array<{ trkpt: GpxTrkpt | GpxTrkpt[] }>;
        }>;
  };
}

const parser = new XMLParser({
  ignoreAttributes: false,
  parseAttributeValue: false,
  attributeNamePrefix: '@_',
});

function asArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

export function parseGpx(xml: string): ParsedGpx {
  const doc = parser.parse(xml) as GpxFile;
  if (!doc.gpx) throw new Error('Invalid GPX: missing <gpx>');
  const trks = asArray(doc.gpx.trk);
  if (trks.length === 0) throw new Error('Invalid GPX: no <trk>');

  const points: Coord4[] = [];
  let name = 'Imported ride';
  for (const trk of trks) {
    if (trk.name) name = trk.name;
    const segs = asArray(trk.trkseg);
    for (const seg of segs) {
      const pts = asArray(seg.trkpt);
      for (const pt of pts) {
        const lng = Number.parseFloat(pt['@_lon']);
        const lat = Number.parseFloat(pt['@_lat']);
        if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;
        const ele = pt.ele !== undefined ? Number(pt.ele) : 0;
        const timeMs = pt.time ? Date.parse(pt.time) : Number.NaN;
        const tsSec = Number.isFinite(timeMs) ? Math.floor(timeMs / 1000) : 0;
        points.push([lng, lat, ele, tsSec]);
      }
    }
  }
  if (points.length < 2) throw new Error('GPX has fewer than 2 valid points');

  const first = points[0]!;
  const last = points[points.length - 1]!;
  const startedAt = first[3] ? new Date(first[3] * 1000) : new Date();
  const endedAt = last[3] ? new Date(last[3] * 1000) : new Date(startedAt.getTime() + 3600_000);

  return { name, startedAt, endedAt, track: points };
}
