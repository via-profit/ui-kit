import { describe, expect, it } from 'vitest';
import getTabScrollDelta from './getTabScrollDelta';

const bounds = (left: number, right: number) => ({ left, right, width: right - left });
const viewport = bounds(0, 300);

describe('getTabScrollDelta', () => {
  it('reveals 48px of the right neighbor of an edge tab', () => {
    expect(getTabScrollDelta(viewport, bounds(200, 300), bounds(100, 200), bounds(300, 400))).toBe(
      48,
    );
  });
  it('reveals the left neighbor symmetrically', () => {
    expect(getTabScrollDelta(viewport, bounds(0, 100), bounds(-100, 0), bounds(100, 200))).toBe(
      -48,
    );
  });
  it('does not move when both neighbors have enough visible space', () => {
    expect(getTabScrollDelta(viewport, bounds(100, 200), bounds(0, 100), bounds(200, 300))).toBe(0);
  });
  it('prioritizes the target when there is insufficient space for a preview', () => {
    expect(getTabScrollDelta(viewport, bounds(20, 300), undefined, bounds(300, 400))).toBe(20);
  });
  it('reveals a completely hidden tab and a short neighbor', () => {
    expect(getTabScrollDelta(viewport, bounds(400, 500), undefined, bounds(504, 524))).toBe(224);
  });
  it('aligns oversized tabs with the reading start in LTR and RTL', () => {
    expect(getTabScrollDelta(viewport, bounds(-50, 350))).toBe(-50);
    expect(getTabScrollDelta(viewport, bounds(-50, 350), undefined, undefined, true)).toBe(50);
  });
  it('does not reserve space beyond the first and last tabs', () => {
    expect(getTabScrollDelta(viewport, bounds(0, 100), undefined, bounds(100, 200))).toBe(0);
    expect(getTabScrollDelta(viewport, bounds(200, 300), bounds(100, 200))).toBe(0);
  });
});
