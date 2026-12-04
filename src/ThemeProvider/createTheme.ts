import Color from '../Color';
import { CreateTheme, UIThemeOverrides } from './index';

export const createTheme: CreateTheme = overrides => {
  const {
    isDark,
    fontSize,
    zIndex,
    color,
    shape,
    spacing,
    padding,
    typography,
    focusRing,
    elevation,
    ...rest
  } = overrides || {};

  const theme: Omit<ReturnType<CreateTheme>, 'color'> & {
    color: Record<string, Color>;
  } = {
    ...rest,
    isDark: typeof isDark === 'boolean' ? isDark : false,
    // Empty by default: the components keep their own fonts, focus and shadows
    typography: { ...typography },
    focusRing: { ...focusRing },
    elevation: { ...elevation },
    fontSize: {
      small: 14,
      normal: 16,
      medium: 18,
      large: 20,
      ...fontSize,
    },
    zIndex: {
      header: 8,
      modal: 10,
      ...zIndex,
    },
    color: {},
    shape: {
      radiusFactor: 0.3,
      ...shape,
    },
    spacing: {
      xs: '0.25em',
      sm: '0.5em',
      md: '1em',
      lg: '1.5em',
      xl: '2em',
      ...spacing,
    },
    padding: {
      control: { y: '0.75em', x: '1em', ...padding?.control },
      item: { y: '0.6em', x: '0.8em', ...padding?.item },
      container: { y: '1em', x: '1em', ...padding?.container },
    },
  };

  // The inferred keys: the consumers may augment UIThemeOverrideColor with their own tokens,
  // and the defaults must not require them
  const defaultColors = {
    backgroundPrimary: '#fafafa',
    backgroundSecondary: '#0e1200',
    textPrimary: '#0b1643',
    textSecondary: '#525252',
    accentPrimary: '#009900',
    accentPrimaryContrast: '#e0f2ea',
    accentSecondary: '#0b1643',
    accentSecondaryContrast: '#FFFFFF',
    error: '#ff2b2b',
    surface: '#fff',
    errorContrast: '#ffffff',
    warning: '#fcbf03',
    warningContrast: '#ffffff',
    success: '#0ca400',
    successContrast: '#ffffff',
  };

  Object.entries({ ...defaultColors, ...color }).forEach(([colorName, colorValue]) => {
    try {
      theme.color[colorName] = Color.fromString(colorValue);
    } catch (error) {
      // A broken custom color must not break the whole theme: keep the default one and warn
      const fallback = defaultColors[colorName as keyof typeof defaultColors];

      console.warn(
        `[ui-kit] invalid color «${colorName}»: ${colorValue}. ` +
          (fallback ? 'The default color is used' : 'The token is skipped'),
      );

      if (fallback) {
        theme.color[colorName] = Color.fromString(fallback);
      }
    }
  });

  return theme as ReturnType<CreateTheme>;
};

/**
 * The colors of the dark theme: a dark background and surfaces, light text and a brighter accent.
 * They are a starting point, not a full design system: override what the product needs
 */
const DARK_COLORS = {
  backgroundPrimary: '#15181e',
  backgroundSecondary: '#2d3440',
  surface: '#262c36',
  textPrimary: '#d8dce3',
  textSecondary: '#8b93a1',
  accentPrimary: '#22c7d6',
  accentPrimaryContrast: '#062a30',
};

/**
 * The dark theme with the same tokens as `createTheme`.
 * The colors above are merged with the overrides, so a product can change only the accents
 */
export const createDarkTheme: CreateTheme = overrides => {
  const { color, ...rest } = overrides ?? {};

  return createTheme({
    ...rest,
    isDark: true,
    color: {
      ...DARK_COLORS,
      ...color,
    },
  });
};

export default createTheme;
