import { it, expect } from 'vitest';
import { createTheme, createDarkTheme, resolveTheme } from './index';

it('merges nested tokens and derives defaults from custom colors', () => {
  const t = createTheme({
    shape: { radiusFactor: 0.5, radius: { md: '8px' } },
    motion: { fast: 0 },
    color: { surface: '#123456' },
    typography: { h1: { lineHeight: 2 } },
  });
  expect(t.shape.radius.sm).toBe('0.5em');
  expect(t.shape.radius.md).toBe('8px');
  expect(t.typography.h1).toMatchObject({ fontSize: '2em', lineHeight: 2 });
  expect(t.motion).toMatchObject({ fast: 0, normal: 180 });
  expect(t.color.fieldBackground).toBe(t.color.surface);
  expect(createDarkTheme().color.overlay.toString()).not.toBe(t.color.overlay.toString());
});
it('normalizes and caches themes with old color tokens', () => {
  const legacy = {
    color: { surface: createTheme({ color: { surface: '#123456' } }).color.surface },
    shape: { radiusFactor: 0.5 },
  };
  const resolved = resolveTheme(legacy);
  expect(resolved.shape.radius.md).toBe('1em');
  expect(resolved.color.fieldBackground).toBe(legacy.color.surface);
  expect(resolved.motion.fast).toBe(120);
  expect(resolveTheme(legacy)).toBe(resolved);
});
