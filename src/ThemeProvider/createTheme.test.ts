import { afterEach, describe, expect, it, vi } from 'vitest';

import createTheme, { createDarkTheme } from './createTheme';

describe('createTheme', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the default color when the override is not a color', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    const theme = createTheme({ color: { error: 'not-a-color' } });

    expect(theme.color.error.toString('hex')).toBe('#ff2b2b');
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('invalid color «error»'));
  });

  it('accepts any radius factor, not only the tenths', () => {
    const theme = createTheme({ shape: { radiusFactor: 0.35 } });

    expect(theme.shape.radiusFactor).toBe(0.35);
  });

  it('creates a dark theme with the dark background and the light text', () => {
    const theme = createDarkTheme();

    expect(theme.isDark).toBe(true);
    expect(theme.color.backgroundPrimary.toString('hex')).toBe('#15181e');
    expect(theme.color.textPrimary.toString('hex')).toBe('#d8dce3');
  });

  it('merges the dark theme overrides over the dark palette', () => {
    const theme = createDarkTheme({ color: { accentPrimary: '#ff5671' } });

    expect(theme.color.accentPrimary.toString('hex')).toBe('#ff5671');
    expect(theme.color.surface.toString('hex')).toBe('#262c36');
  });

  it('parses the overrides into Color instances', () => {
    const theme = createTheme({ color: { accentPrimary: '#123456' } });

    expect(theme.color.accentPrimary.toString('hex')).toBe('#123456');
  });
});
