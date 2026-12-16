import Color from '../Color';
import type { CreateTheme, ThemeInput, UITheme, UIThemeOverrides } from './index';

const resolved = new WeakMap<object, UITheme>();
type Input = Omit<UIThemeOverrides, 'color'> & {
  readonly color?: Partial<Record<keyof UITheme['color'], string | Color>>;
};
const build = (overrides?: Input): UITheme => {
  const {
    isDark,
    fontSize,
    zIndex,
    color,
    shape,
    sizes,
    motion,
    spacing,
    padding,
    typography,
    focusRing,
    elevation,
    ...rest
  } = overrides || {};

  const factor = shape?.radiusFactor ?? 0.3;
  const controlPadding = padding?.control?.y ?? '0.75em';
  const theme: Omit<ReturnType<CreateTheme>, 'color'> & {
    color: Record<string, Color>;
  } = {
    ...rest,
    isDark: typeof isDark === 'boolean' ? isDark : false,
    // Merge each style independently so a custom line height preserves the font size.
    typography: {
      ...typography,
      h1: { fontSize: '2em', fontWeight: 700, ...typography?.h1 },
      h2: { fontSize: '1.5em', fontWeight: 500, ...typography?.h2 },
      h3: { fontSize: '1.25em', fontWeight: 500, ...typography?.h3 },
      h4: { fontSize: '1.1em', fontWeight: 500, ...typography?.h4 },
      h5: { fontSize: '1em', fontWeight: 500, ...typography?.h5 },
      h6: { fontSize: '0.9em', fontWeight: 500, ...typography?.h6 },
      paragraph: { fontSize: '1em', fontWeight: 300, ...typography?.paragraph },
      span: { fontSize: '1em', ...typography?.span },
      strong: { fontSize: '1em', ...typography?.strong },
      sectionTitle: { ...typography?.sectionTitle },
      sectionDescription: { ...typography?.sectionDescription },
    },
    sizes: {
      control: 'calc(1.2em + 2 * ' + controlPadding + ' + 2 * 0.0625em)',
      touch: '2.75rem',
      popup: '24rem',
      measure: '48em',
      measureNarrow: '28em',
      ...sizes,
    },
    motion: { fast: 120, normal: 180, slow: 240, easing: 'ease-out', ...motion },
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
      radius: {
        sm: factor + 'em',
        md: factor * 2 + 'em',
        lg: factor * 3 + 'em',
        xl: factor * 4 + 'em',
        full: '9999px',
        ...shape?.radius,
      },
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
    info: '#1265b0',
    infoContrast: '#ffffff',
    error: '#ff2b2b',
    surface: '#fff',
    errorContrast: '#ffffff',
    warning: '#fcbf03',
    warningContrast: '#ffffff',
    success: '#0ca400',
    successContrast: '#ffffff',
  };

  Object.entries<string | Color>({ ...defaultColors, ...color }).forEach(
    ([colorName, colorValue]) => {
      try {
        theme.color[colorName] =
          colorValue instanceof Color ? colorValue : Color.fromString(colorValue);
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
    },
  );

  const c = theme.color;
  c.muted ??= c.textSecondary;
  c.mutedContrast ??= c.muted.getContrastColor();
  c.border ??= isDark ? c.textPrimary.darken(100) : c.textPrimary.lighten(150);
  c.borderStrong ??= c.textPrimary.alpha(0.55);
  c.fieldBackground ??= c.textFieldBackground ?? c.surface;
  c.textDisabled ??= c.textPrimary.alpha(0.4);
  c.overlay ??= (isDark ? c.backgroundPrimary : c.textPrimary).darken(30).alpha(0.8);

  const complete = theme as UITheme;
  resolved.set(complete, complete);

  return complete;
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
  info: '#85c9ff',
  infoContrast: '#062a30',
  accentPrimary: '#22c7d6',
  accentPrimaryContrast: '#062a30',
};

/**
 * The dark theme with the same tokens as `createTheme`.
 * The colors above are merged with the overrides, so a product can change only the accents
 */
const buildDark = (overrides?: Input) => {
  const { color, ...rest } = overrides ?? {};

  return build({
    ...rest,
    isDark: true,
    color: {
      ...DARK_COLORS,
      ...color,
    },
  });
};

export const createTheme: CreateTheme = build;
export const createDarkTheme: CreateTheme = buildDark;

/** @internal Resolve once per Emotion context, including legacy themes with Color instances. */
export const completeTheme = (input: ThemeInput): UITheme => {
  const cached = resolved.get(input);
  if (cached) return cached;
  const theme = input.isDark ? buildDark(input) : build(input);
  resolved.set(input, theme);

  return theme;
};
export default createTheme;
