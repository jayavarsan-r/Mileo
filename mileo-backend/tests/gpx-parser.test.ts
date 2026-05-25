import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { parseGpx } from '../src/lib/gpx-parser';

describe('GPX parser', () => {
  it('parses a basic ride GPX', () => {
    const xml = fs.readFileSync(path.join(__dirname, 'fixtures/sample-ride.gpx'), 'utf8');
    const parsed = parseGpx(xml);
    expect(parsed.track.length).toBeGreaterThan(10);
    expect(parsed.startedAt.getTime()).toBeLessThan(parsed.endedAt.getTime());
    expect(parsed.name).toMatch(/Bangalore/u);
  });

  it('parses a GPX without elevation', () => {
    const xml = fs.readFileSync(path.join(__dirname, 'fixtures/no-ele.gpx'), 'utf8');
    const parsed = parseGpx(xml);
    expect(parsed.track.length).toBeGreaterThan(10);
    // every point should have an elevation of 0 (default when ele missing)
    expect(parsed.track.every((p) => p[2] === 0)).toBe(true);
  });

  it('throws on invalid GPX', () => {
    expect(() => parseGpx('<not-gpx />')).toThrow();
  });
});
