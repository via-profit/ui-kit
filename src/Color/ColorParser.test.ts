import { describe, expect, it } from 'vitest';

import { ColorParser } from './ColorParser';

const parse = (value: string) => {
  const { r, g, b, a } = ColorParser.parse(value);

  return [r, g, b, a];
};

describe('ColorParser', () => {
  it('parses the named colors case-insensitively', () => {
    expect(parse('  RED ')).toEqual([255, 0, 0, 1]);
    expect(parse('RebeccaPurple')).toEqual([102, 51, 153, 1]);
  });

  it('parses transparent', () => {
    expect(parse('transparent')).toEqual([0, 0, 0, 0]);
  });

  it('parses the hex formats', () => {
    expect(parse('#abc')).toEqual([170, 187, 204, 1]);
    expect(parse('#abcd')).toEqual([170, 187, 204, 0.87]);
    expect(parse('#aabbcc')).toEqual([170, 187, 204, 1]);
    expect(parse('#aabbccdd')).toEqual([170, 187, 204, 0.87]);
  });

  it('clamps the rgb channels', () => {
    expect(parse('rgb(300, -10, 128)')).toEqual([255, 0, 128, 1]);
    expect(parse('rgb(50%, 0%, 100%)')).toEqual([128, 0, 255, 1]);
  });

  it('parses the alpha as a number and as a percentage', () => {
    expect(parse('rgba(1, 2, 3, 0.7)')[3]).toBe(0.7);
    expect(parse('rgba(1, 2, 3, 50%)')[3]).toBe(0.5);
    expect(parse('rgba(1, 2, 3, 2)')[3]).toBe(1);
    expect(parse('rgba(1, 2, 3, -1)')[3]).toBe(0);
  });

  it('parses the hsl hue in degrees, turns and radians', () => {
    // The same hue written in the different units gives the same color.
    // turn and degree multipliers are exact, the radian one is compared with its degree twin
    expect(parse('hsl(90, 100%, 50%)')).toEqual([128, 255, 0, 1]);
    expect(parse('hsl(0.25turn, 100%, 50%)')).toEqual([128, 255, 0, 1]);
    expect(parse('hsl(1rad, 100%, 50%)')).toEqual(parse('hsl(57.29577951308232, 100%, 50%)'));
  });

  it('wraps the negative and the overlong hue around the wheel', () => {
    expect(parse('hsl(-90, 100%, 50%)')).toEqual(parse('hsl(270, 100%, 50%)'));
    expect(parse('hsl(450, 100%, 50%)')).toEqual(parse('hsl(90, 100%, 50%)'));
  });

  it('clamps the saturation and the lightness', () => {
    expect(parse('hsl(0, 150%, 50%)')).toEqual([255, 0, 0, 1]);
    expect(parse('hsl(0, 100%, 120%)')).toEqual([255, 255, 255, 1]);
  });

  it('renders the zero saturation as the gray', () => {
    expect(parse('hsl(120, 0%, 50%)')).toEqual([128, 128, 128, 1]);
  });

  it('throws on the unsupported values', () => {
    ['', '   ', 'not-a-color', '#12', '#12345', 'rgb(1, 2)', 'hsl(1, 2)', 'rgb(a, b, c)'].forEach(
      value => {
        expect(() => ColorParser.parse(value)).toThrow();
      },
    );
  });
});
