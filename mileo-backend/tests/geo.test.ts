import { describe, expect, it } from 'vitest';
import {
  bboxOf,
  bboxToWktPolygon,
  chunk,
  computeElevation,
  computeMaxSpeedKmh,
  computeMovingSeconds,
  haversineMeters,
  lineLengthMeters,
  toWktLineString,
} from '../src/lib/geo';

describe('haversineMeters', () => {
  it('returns 0 for identical points', () => {
    expect(haversineMeters([77.5946, 12.9716], [77.5946, 12.9716])).toBeLessThan(0.01);
  });
  it('measures ~111km per degree of latitude', () => {
    const d = haversineMeters([0, 0], [0, 1]);
    expect(d).toBeGreaterThan(110_000);
    expect(d).toBeLessThan(112_000);
  });
});

describe('lineLengthMeters', () => {
  it('sums segment lengths', () => {
    const coords: Array<[number, number]> = [
      [0, 0],
      [0, 1],
      [0, 2],
    ];
    const total = lineLengthMeters(coords);
    expect(total).toBeGreaterThan(220_000);
    expect(total).toBeLessThan(224_000);
  });
});

describe('bboxOf', () => {
  it('finds extremes', () => {
    const b = bboxOf([
      [10, 20],
      [12, 19],
      [11, 25],
    ]);
    expect(b).toEqual({ minLng: 10, minLat: 19, maxLng: 12, maxLat: 25 });
  });
});

describe('toWktLineString', () => {
  it('builds WKT', () => {
    expect(toWktLineString([[1, 2], [3, 4]])).toBe('LINESTRING(1 2, 3 4)');
  });
});

describe('bboxToWktPolygon', () => {
  it('builds closed ring', () => {
    const p = bboxToWktPolygon({ minLng: 0, minLat: 0, maxLng: 1, maxLat: 1 });
    expect(p).toMatch(/^POLYGON\(\(0 0, 1 0, 1 1, 0 1, 0 0\)\)$/u);
  });
});

describe('chunk', () => {
  it('chunks without overlap', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });
  it('chunks with overlap of 1', () => {
    expect(chunk([1, 2, 3, 4, 5], 3, 1)).toEqual([
      [1, 2, 3],
      [3, 4, 5],
    ]);
  });
});

describe('moving time and max speed', () => {
  it('computeMovingSeconds ignores stops', () => {
    // 0..1 second moving 100m, then 100s "stopped" not moving
    const t = 1_000_000_000;
    const track: Array<[number, number, number, number]> = [
      [0, 0, 0, t],
      [0.001, 0, 0, t + 1],
      [0.001, 0, 0, t + 101],
    ];
    const moving = computeMovingSeconds(track);
    expect(moving).toBe(1);
  });
  it('computeMaxSpeedKmh', () => {
    const t = 1_000_000_000;
    const track: Array<[number, number, number, number]> = [
      [0, 0, 0, t],
      [0, 0.01, 0, t + 60], // ~1.1km in 60s ≈ 66 km/h
    ];
    const max = computeMaxSpeedKmh(track);
    expect(max).toBeGreaterThan(60);
    expect(max).toBeLessThan(72);
  });
  it('computeElevation gain/loss', () => {
    const track: Array<[number, number, number, number]> = [
      [0, 0, 100, 0],
      [0, 0.001, 150, 0],
      [0, 0.002, 110, 0],
      [0, 0.003, 160, 0],
    ];
    const { gain, loss } = computeElevation(track);
    expect(gain).toBe(100);
    expect(loss).toBe(40);
  });
});
