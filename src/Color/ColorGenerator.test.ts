import { describe, expect, it } from 'vitest';

import { ColorGenerator } from './ColorGenerator';

describe('ColorGenerator', () => {
  it('exposes the six palettes of ten colors', () => {
    const palettes = ColorGenerator.getPalettes();

    expect(Object.keys(palettes).sort()).toEqual([
      'autumn',
      'forest',
      'muted',
      'ocean',
      'pastel',
      'vibrant',
    ]);
    Object.values(palettes).forEach(colors => {
      expect(colors).toHaveLength(10);
    });
  });

  it('returns a copy of the palettes', () => {
    ColorGenerator.getPalettes().pastel.push('#000000');

    expect(ColorGenerator.getPalettes().pastel).toHaveLength(10);
  });

  it('maps the uuid to a color of the chosen palette, stably', () => {
    const uuid = 'd0f9a7bc-1e2d-4f3a-9b8c-7d6e5f4a3b2c';

    (['pastel', 'vibrant', 'muted', 'autumn', 'ocean', 'forest'] as const).forEach(palette => {
      const color = ColorGenerator.fromUuid(uuid, palette);

      expect(color.toString()).toBe(ColorGenerator.fromUuid(uuid, palette).toString());
      const paletteColors = ColorGenerator.getPalettes()[palette].map(c => c.toLowerCase());
      expect(paletteColors).toContain(color.toString('hex').toLowerCase());
    });
  });

  it('hashes the strings to valid colors, stably', () => {
    ['via-profit', 'ui-kit', ''].forEach(str => {
      const color = ColorGenerator.fromString(str);

      expect(color.r).toBeGreaterThanOrEqual(0);
      expect(color.r).toBeLessThanOrEqual(255);
      expect(color.a).toBe(1);
      expect(color.toString()).toBe(ColorGenerator.fromString(str).toString());
    });
  });

  it('generates the palette of five colors by default', () => {
    const palette = ColorGenerator.generatePalette('via-profit');

    expect(palette).toHaveLength(5);
    expect(ColorGenerator.generatePalette('via-profit')).toHaveLength(5);
    expect(ColorGenerator.generatePalette('via-profit', 3)).toHaveLength(3);
  });

  it('spreads the palette hues: the colors do not repeat', () => {
    const colors = ColorGenerator.generatePalette('via-profit').map(color => color.toString());

    expect(new Set(colors).size).toBe(5);
  });
});
