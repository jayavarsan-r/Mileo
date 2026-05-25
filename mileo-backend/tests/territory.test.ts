import { describe, expect, it } from 'vitest';
import { rarityFromClaimCount } from '../src/services/territory.service';

describe('rarityFromClaimCount', () => {
  it('under 10 = uncharted', () => {
    expect(rarityFromClaimCount(0)).toBe('uncharted');
    expect(rarityFromClaimCount(9)).toBe('uncharted');
  });
  it('under 50 = rare', () => {
    expect(rarityFromClaimCount(10)).toBe('rare');
    expect(rarityFromClaimCount(49)).toBe('rare');
  });
  it('under 500 = explored', () => {
    expect(rarityFromClaimCount(50)).toBe('explored');
    expect(rarityFromClaimCount(499)).toBe('explored');
  });
  it('500+ = common', () => {
    expect(rarityFromClaimCount(500)).toBe('common');
    expect(rarityFromClaimCount(50_000)).toBe('common');
  });
});
