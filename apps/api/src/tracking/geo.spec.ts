import { estimateEtaMinutes, haversineKm } from '@jhilko/shared';
import { describe, expect, it } from 'vitest';

describe('geo utils', () => {
  it('computes haversine distance', () => {
    const km = haversineKm(27.7172, 85.324, 27.7, 85.35);
    expect(km).toBeGreaterThan(0);
    expect(km).toBeLessThan(10);
  });

  it('estimates ETA at 25 km/h', () => {
    const eta = estimateEtaMinutes(27.7172, 85.324, 27.7, 85.35, 25);
    expect(eta).toBeGreaterThanOrEqual(1);
  });
});
