import type { UITheme, ThemeInput } from './index';
import createTheme, { completeTheme } from './createTheme';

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
export const resolveTheme = (theme?: ThemeInput | null): UITheme => {
  if (!theme || Object.keys(theme).length === 0) {
    warnAboutMissingProvider();

    return getDefaultTheme();
  }

  return completeTheme(theme);
};

export default getDefaultTheme;
