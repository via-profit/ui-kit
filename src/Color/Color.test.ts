import { describe, expect, it } from 'vitest';

import { Color } from './Color';

describe('Color', () => {
  describe('factories', () => {
    it('parses a HEX string', () => {
      const color = Color.fromString('#ff0000');

      expect([color.r, color.g, color.b, color.a]).toEqual([255, 0, 0, 1]);
    });

    it('parses a short HEX with alpha', () => {
      const color = Color.fromString('#f00c');

      expect([color.r, color.g, color.b, color.a]).toEqual([255, 0, 0, 0.8]);
    });

    it('parses a long HEX with alpha', () => {
      const color = Color.fromString('#00000080');

      expect([color.r, color.g, color.b, color.a]).toEqual([0, 0, 0, 0.5]);
    });

    it('parses a named color', () => {
      const color = Color.fromString('red');

      expect(color.toString('hex')).toBe('#ff0000');
    });

    it('parses transparent', () => {
      const color = Color.fromString('transparent');

      expect(color.a).toBe(0);
    });

    it('parses rgb() and rgba() with the percentages and the space syntax', () => {
      expect(Color.fromString('rgb(10, 20, 30)').toRgbString(false)).toBe('rgb(10, 20, 30)');
      expect(Color.fromString('rgb(10 20 30 / 50%)').a).toBe(0.5);
      expect(Color.fromString('rgb(50%, 100%, 0%)').toRgbString(false)).toBe('rgb(128, 255, 0)');
    });

    it('parses hsl() with degrees, turns and negative wrap', () => {
      expect(Color.fromString('hsl(0, 100%, 50%)').toRgbString(false)).toBe('rgb(255, 0, 0)');
      expect(Color.fromString('hsl(180, 100%, 50%)').toRgbString(false)).toBe('rgb(0, 255, 255)');
      expect(Color.fromString('hsl(0.5turn, 100%, 50%)').toRgbString(false)).toBe(
        'rgb(0, 255, 255)',
      );
      // -90 wraps to 270. The red channel is 127, not 128: the engine rounds
      // the float 127.49999999999996, not the exact 0.5 * 255
      expect(Color.fromString('hsl(-90, 100%, 50%)').toRgbString(false)).toBe('rgb(127, 0, 255)');
    });

    it('clamps the channels of fromRgb', () => {
      const color = Color.fromRgb(300, -50, 128, 2);

      expect([color.r, color.g, color.b, color.a]).toEqual([255, 0, 128, 1]);
    });

    it('creates the same color from the same uuid', () => {
      expect(Color.fromUuid('d0f9a7bc-1e2d-4f3a-9b8c-7d6e5f4a3b2c').toString()).toBe(
        Color.fromUuid('d0f9a7bc-1e2d-4f3a-9b8c-7d6e5f4a3b2c').toString(),
      );
    });

    it('hashes a string to a stable color', () => {
      expect(Color.fromHashString('via-profit').toString()).toBe(
        Color.fromHashString('via-profit').toString(),
      );
    });
  });

  describe('adjustments', () => {
    it('lightens and darkens by the units', () => {
      const color = Color.fromRgb(100, 100, 100);

      expect(color.lighten(50).r).toBe(150);
      expect(color.darken(50).r).toBe(50);
      // The source color is not touched
      expect(color.r).toBe(100);
    });

    it('clamps the result of lighten and darken', () => {
      expect(Color.fromString('#ff0000').lighten(100).r).toBe(255);
      expect(Color.fromRgb(100, 100, 100).darken(150).r).toBe(0);
    });

    it('changes the brightness multiplicatively', () => {
      const color = Color.fromRgb(100, 100, 100);

      expect(color.luminance(0.2).r).toBe(120);
      expect(color.luminance(-0.5).r).toBe(50);
      expect(color.adjustBrightness(50).r).toBe(150);
    });

    it('changes the alpha with clamping', () => {
      expect(Color.fromRgb(0, 0, 0, 1).alpha(0.5).a).toBe(0.5);
      expect(Color.fromRgb(0, 0, 0, 1).alpha(2).a).toBe(1);
      expect(Color.fromRgb(0, 0, 0, 1).alpha(-0.5).a).toBe(0);
    });
  });

  describe('luminance and contrast', () => {
    it('returns the WCAG relative luminance', () => {
      expect(Color.fromString('#000000').getLuminance()).toBe(0);
      expect(Color.fromString('#ffffff').getLuminance()).toBe(1);
    });

    it('returns the contrast between the colors', () => {
      expect(Color.fromString('#000000').getContrast('#ffffff')).toBeCloseTo(21, 5);
      expect(Color.fromString('#000000').getContrast('#000000')).toBe(1);
    });

    it('detects the light colors', () => {
      expect(Color.fromString('#ffffff').isLight()).toBe(true);
      expect(Color.fromString('#000000').isLight()).toBe(false);
    });

    it('picks the most contrast text color', () => {
      expect(Color.fromString('#000000').getContrastColor().toString('hex')).toBe('#ffffff');
      expect(Color.fromString('#ffffff').getContrastColor().toString('hex')).toBe('#000000');
      // A mid color: black text on orange is several times more readable than white
      expect(Color.fromRgb(255, 165, 0).getContrastColor().toString('hex')).toBe('#000000');
    });
  });

  describe('mix', () => {
    it('mixes with another color by the weight', () => {
      const mixed = Color.fromRgb(0, 0, 0).mix('#ffffff');

      expect(mixed.toRgbString(false)).toBe('rgb(128, 128, 128)');
      expect(Color.fromRgb(0, 0, 0).mix('#ffffff', 0).toRgbString(false)).toBe('rgb(0, 0, 0)');
      expect(Color.fromRgb(0, 0, 0).mix('#ffffff', 1).toRgbString(false)).toBe(
        'rgb(255, 255, 255)',
      );
    });

    it('mixes the alpha channel', () => {
      const mixed = Color.fromRgb(0, 0, 0, 1).mix(Color.fromString('rgba(255,255,255,0)'));

      expect(mixed.a).toBe(0.5);
    });
  });

  describe('formats', () => {
    const red = Color.fromString('#ff0000');

    it('renders rgba by default', () => {
      expect(red.toString()).toBe('rgba(255, 0, 0, 1)');
      expect(red.toString('rgb')).toBe('rgb(255, 0, 0)');
    });

    it('renders the hex without the alpha until it is asked for', () => {
      expect(red.toString('hex')).toBe('#ff0000');
      expect(red.toHexString(true)).toBe('#ff0000');
      expect(red.alpha(0.5).toHexString(true)).toBe('#ff000080');
    });

    it('renders the hsl family', () => {
      expect(red.toHsl()).toEqual([0, 100, 50]);
      expect(red.toHslString(false)).toBe('hsl(0, 100%, 50%)');
      expect(red.toString('hsl')).toBe('hsl(0, 100%, 50%)');
      expect(red.toString('hsla')).toBe('hsla(0, 100%, 50%, 1)');
      expect(Color.fromString('#ffffff').toHsl()).toEqual([0, 0, 100]);
      expect(Color.fromRgb(128, 128, 128).toHsl()[1]).toBe(0);
    });
  });
});
