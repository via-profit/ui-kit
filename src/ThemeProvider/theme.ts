import type { Theme } from '@emotion/react';

import type { UITheme } from './index';
import createTheme, { createDarkTheme } from './createTheme';

let defaultTheme: UITheme | null = null;
let warnedAboutMissingProvider = false;

/**
 * The theme every component falls back to when the application is not wrapped in a `ThemeProvider`
 */
export const getDefaultTheme = (): UITheme => {
  if (!defaultTheme) {
    defaultTheme = createTheme();
  }

  return defaultTheme;
};

const mergedThemes = new WeakMap<object, UITheme>();

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' &&
  value !== null &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

/**
 * The nested tokens are merged too: a partial `{ spacing: { md: '2em' } }`
 * must keep the other steps. The `Color` instances are not plain objects and are taken as is
 */
const mergeTheme = (base: object, patch: object): Record<string, unknown> => {
  const result: Record<string, unknown> = { ...base };

  Object.entries(patch).forEach(([key, value]) => {
    const baseValue = (base as Record<string, unknown>)[key];

    result[key] =
      isPlainObject(value) && isPlainObject(baseValue) ? mergeTheme(baseValue, value) : value;
  });

  return result;
};

const warnAboutMissingProvider = () => {
  if (warnedAboutMissingProvider) {
    return;
  }

  warnedAboutMissingProvider = true;

  // The library is bundled for the browsers: `process` may not exist there
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production') {
    return;
  }

  console.warn(
    '[ui-kit] No ThemeProvider found: the components fall back to the default theme. ' +
      'Wrap the app in <ThemeProvider theme={createTheme()}> to customize it.',
  );
};

/**
 * Emotion returns an empty object when there is no `ThemeProvider`.
 * The partial themes are merged over the default one, so the components never read missing tokens
 */
export const resolveTheme = (theme?: Theme | null): UITheme => {
  if (
    theme?.color?.border &&
    theme.color.fieldBackground &&
    theme.color.overlay &&
    theme.color.textDisabled &&
    theme.color.info &&
    theme.shape?.radius?.md &&
    theme.motion?.normal !== undefined &&
    theme.sizes?.control &&
    theme.typography?.h1
  ) {
    return theme as UITheme;
  }

  if (!theme || Object.keys(theme).length === 0) {
    warnAboutMissingProvider();

    return getDefaultTheme();
  }

  const cached = mergedThemes.get(theme);

  if (cached) {
    return cached;
  }

  const base = theme.isDark
    ? createDarkTheme({ shape: theme.shape, padding: theme.padding })
    : createTheme({ shape: theme.shape, padding: theme.padding });
  const merged = mergeTheme(base, theme) as unknown as UITheme;
  mergedThemes.set(theme, merged);

  return merged;
};

export default getDefaultTheme;
