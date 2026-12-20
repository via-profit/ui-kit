import { describe, expect, it } from 'vitest';

import {
  addStep,
  clamp,
  createFormatter,
  isAllowedDraft,
  normalizeValue,
  parseDraft,
  snapToStep,
} from './utils';

describe('QuantitySelector utils', () => {
  it('clamps the value to the bounds', () => {
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it('snaps the value to the nearest step from min without floating point noise', () => {
    expect(snapToStep(7, 0, 5)).toBe(5);
    expect(snapToStep(8, 0, 5)).toBe(10);
    expect(snapToStep(0.30000000000000004, 0, 0.1)).toBe(0.3);
    expect(snapToStep(1.7, 0.5, 0.5)).toBe(1.5);
  });

  it('normalizes the value by the bounds and the step', () => {
    const config = { min: 0, max: 10, step: 3, snapOnStep: true };

    expect(normalizeValue(4, config)).toBe(3);
    expect(normalizeValue(12, config)).toBe(9);
    expect(normalizeValue(-1, config)).toBe(0);
    expect(normalizeValue(4, { ...config, snapOnStep: false })).toBe(4);
    // The snap result must not leave the range even if the maximum is off the step grid
    expect(normalizeValue(10, { min: 0, max: 10, step: 6, snapOnStep: true })).toBe(10);
  });

  it('adds a step without floating point artifacts', () => {
    expect(addStep(0.2, 0.1, 0, 0.1)).toBe(0.3);
    expect(addStep(1, 1, 0, 1)).toBe(2);
  });

  it('formats the value and falls back to the raw number', () => {
    const percent = createFormatter({ style: 'percent' });

    expect(percent(0.5)).toBe(new Intl.NumberFormat(undefined, { style: 'percent' }).format(0.5));
    expect(createFormatter()(1000)).toBe('1000');
  });

  it('accepts only the numeric draft', () => {
    expect(isAllowedDraft('', true)).toBe(true);
    expect(isAllowedDraft('-', true)).toBe(true);
    expect(isAllowedDraft('-12', true)).toBe(true);
    expect(isAllowedDraft('-', false)).toBe(false);
    expect(isAllowedDraft('007', false)).toBe(true);
    expect(isAllowedDraft('1e5', true)).toBe(false);
    expect(isAllowedDraft('abc', true)).toBe(false);
    expect(isAllowedDraft('1-2', true)).toBe(false);
  });

  it('parses the draft and keeps invalid drafts empty', () => {
    expect(parseDraft('007')).toBe(7);
    expect(parseDraft('-3')).toBe(-3);
    expect(parseDraft('')).toBeNull();
    expect(parseDraft('-')).toBeNull();
  });
});
