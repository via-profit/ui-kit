import type { Theme } from '@emotion/react';
import { describe, expect, it } from 'vitest';

import { resolveSpacing } from './spacing';

// resolveSpacing reads nothing but the spacing scale
const theme = {
  spacing: { xs: '0.25em', sm: '0.5em', md: '1em', lg: '1.5em', xl: '2em' },
} as unknown as Theme;

describe('resolveSpacing', () => {
  it('resolves a number to pixels', () => {
    expect(resolveSpacing(theme, 5)).toBe('5px');
    expect(resolveSpacing(theme, 0)).toBe('0px');
  });

  it('resolves a scale step through the theme', () => {
    expect(resolveSpacing(theme, 'md')).toBe('1em');
    expect(resolveSpacing(theme, 'xs')).toBe('0.25em');
  });

  it('passes an arbitrary CSS length through', () => {
    expect(resolveSpacing(theme, '10px')).toBe('10px');
    expect(resolveSpacing(theme, 'unknown-step')).toBe('unknown-step');
  });
});
