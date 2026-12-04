import { describe, expect, it } from 'vitest';

import { clamp, snapToStep, valueToPercent } from './utils';

describe('Slider utils', () => {
  describe('clamp', () => {
    it('keeps the value inside the range', () => {
      expect(clamp(5, 0, 10)).toBe(5);
      expect(clamp(-1, 0, 10)).toBe(0);
      expect(clamp(11, 0, 10)).toBe(10);
    });
  });

  describe('snapToStep', () => {
    it('snaps to the nearest step counted from the minimum', () => {
      expect(snapToStep(0.14, 0, 0.1)).toBe(0.1);
      expect(snapToStep(0.16, 0, 0.1)).toBe(0.2);
      expect(snapToStep(7.4, 5, 1)).toBe(7);
      expect(snapToStep(7.5, 5, 1)).toBe(8);
    });

    it('rounds to the precision of the step and the minimum', () => {
      // 0.1 + 0.2 must give 0.3, not 0.30000000000000004
      expect(snapToStep(0.30000000000000004, 0, 0.1)).toBe(0.3);
      expect(snapToStep(1.15, 0.05, 0.1)).toBe(1.15);
    });
  });

  describe('valueToPercent', () => {
    it('places the value on the rail', () => {
      expect(valueToPercent(50, 0, 100)).toBe(50);
      expect(valueToPercent(25, 0, 200)).toBe(12.5);
    });

    it('returns zero for the empty range', () => {
      expect(valueToPercent(10, 10, 10)).toBe(0);
    });
  });
});
