import React from 'react';
import { ThemeProvider as EmotionProvider } from '@emotion/react';

import type Color from '../Color';
import { getDefaultTheme, resolveTheme } from './theme';

export { useTheme } from './useTheme';
export { getDefaultTheme, resolveTheme };

export { createTheme, createDarkTheme } from './createTheme';
export * from './size';
export * from './tokens';

export type UITheme = Required<
  Omit<
    UIThemeOverrides,
    | 'isDark'
    | 'fontSize'
    | 'zIndex'
    | 'shape'
    | 'sizes'
    | 'motion'
    | 'color'
    | 'spacing'
    | 'padding'
    | 'typography'
    | 'focusRing'
    | 'elevation'
  >
> & {
  readonly typography: UIThemeOverrideTypography;
  readonly focusRing: UIThemeOverrideFocusRing;
  readonly elevation: UIThemeOverrideElevation;
  readonly isDark: boolean;
  readonly fontSize: Record<keyof UIThemeOverrideFontSize, number>;
  readonly zIndex: Required<UIThemeOverrideZIndex>;
  readonly color: Record<keyof UIThemeOverrideColor, Color>;
  readonly shape: Required<Omit<UIThemeOverrideShape, 'radius'>> & {
    readonly radius: Required<UIThemeOverrideRadius>;
  };
  readonly sizes: Required<UIThemeOverrideSizes>;
  readonly motion: Required<UIThemeOverrideMotion>;
  readonly spacing: Required<UIThemeOverrideSpacing>;
  readonly padding: Record<ThemePadding, Required<UIThemeOverridePaddingValue>>;
};

export interface UIThemeOverrideColor {
  readonly border?: string;
  readonly borderStrong?: string;
  readonly fieldBackground?: string;
  readonly overlay?: string;
  readonly textDisabled?: string;
  readonly muted?: string;
  readonly mutedContrast?: string;
  readonly info?: string;
  readonly infoContrast?: string;
  readonly backgroundPrimary?: string;
  readonly backgroundSecondary?: string;
  readonly surface?: string;
  readonly textPrimary?: string;
  readonly textSecondary?: string;
  readonly accentPrimary?: string;
  readonly accentPrimaryContrast?: string;
  readonly accentSecondary?: string;
  readonly accentSecondaryContrast?: string;
  readonly error?: string;
  readonly errorContrast?: string;
  readonly warning?: string;
  readonly warningContrast?: string;
  readonly success?: string;
  readonly successContrast?: string;
}

/**
 * The font of the theme. The components inherit the font of the page:
 * apply `theme.typography.fontFamily` to the `body` of your application
 */
export interface UIThemeOverrideTypography {
  readonly h1?: ThemeTextStyle;
  readonly h2?: ThemeTextStyle;
  readonly h3?: ThemeTextStyle;
  readonly h4?: ThemeTextStyle;
  readonly h5?: ThemeTextStyle;
  readonly h6?: ThemeTextStyle;
  readonly paragraph?: ThemeTextStyle;
  readonly span?: ThemeTextStyle;
  readonly strong?: ThemeTextStyle;
  readonly sectionTitle?: ThemeTextStyle;
  readonly sectionDescription?: ThemeTextStyle;
  readonly fontFamily?: string;
}

/**
 * The outline of the focused element. Without these values every component draws its own focus
 */
export interface UIThemeOverrideFocusRing {
  /**
   * e.g. `2px`
   */
  readonly width?: string;

  /**
   * The gap between the element and the outline, e.g. `1px`
   */
  readonly offset?: string;

  /**
   * Any CSS color. Without it the outline has the color of the component
   */
  readonly color?: string;
}

/**
 * The shadows by the level of the elements. Without a value the components of the level
 * get the default shadow of the kit: all of them have the same shadow
 */
export interface UIThemeOverrideElevation {
  /**
   * The elements over the page: Menu, Calendar, Toast, Tooltip
   */
  readonly popup?: string;

  /**
   * The modal windows over the page: Dialog, Drawer, MessageBox, ConfirmBox.
   * Without a value the windows get the `popup` shadow of the theme, then the default shadow of the level
   */
  readonly modal?: string;

  /**
   * The cards and the panels on the page: Surface, Accordion, Table
   */
  readonly surface?: string;

  /**
   * The raised parts of the controls: the knob of the Switch
   */
  readonly control?: string;
}

export type ThemeElevation = keyof UIThemeOverrideElevation;

export interface UIThemeOverrideZIndex {
  readonly header?: number;
  readonly modal?: number;
}

export type ThemeTextStyle = Pick<React.CSSProperties, 'fontSize' | 'fontWeight' | 'lineHeight'>;
export interface UIThemeOverrideSizes {
  readonly control?: string;
  readonly touch?: string;
  readonly popup?: string;
  readonly measure?: string;
  readonly measureNarrow?: string;
}
/** Durations in milliseconds. */
export interface UIThemeOverrideMotion {
  readonly fast?: number;
  readonly normal?: number;
  readonly slow?: number;
  readonly easing?: string;
}
export interface UIThemeOverrideRadius {
  readonly sm?: string;
  readonly md?: string;
  readonly lg?: string;
  readonly xl?: string;
  readonly full?: string;
}
export interface UIThemeOverrideShape {
  readonly radius?: UIThemeOverrideRadius;
  /**
   * The base corner radius in `em`: `0` — square corners, `1` — fully rounded.
   * The components multiply it for the larger surfaces, so any number works, not only the tenths
   * @deprecated Set shape.radius instead. The factor still supplies missing radii.
   */
  readonly radiusFactor?: number;
}

/**
 * The spacing scale: the gaps between the elements (`<Stack>`, `<Grid>`) and the paddings.
 * Any CSS length, `em` is recommended: the spacing grows together with the font size
 */
export interface UIThemeOverrideSpacing {
  readonly xs?: string;
  readonly sm?: string;
  readonly md?: string;
  readonly lg?: string;
  readonly xl?: string;
}

export type ThemeSpacing = keyof UIThemeOverrideSpacing;

/**
 * The inner padding of one class of the elements. Any CSS length, `em` is recommended:
 * the padding grows together with the font size
 */
export interface UIThemeOverridePaddingValue {
  /**
   * The top and the bottom padding
   */
  readonly y?: string;

  /**
   * The left and the right padding
   */
  readonly x?: string;
}

/**
 * The inner paddings of the components, by the class of the elements.
 * Smaller paddings make a denser interface without changing the font size
 */
export interface UIThemeOverridePadding {
  /**
   * The controls: Button, TextField, TextArea, Selectbox, DatePicker, Autocomplete.
   * `y` sets the height of the controls, all of them have the same height
   */
  readonly control?: UIThemeOverridePaddingValue;

  /**
   * The rows of the lists: the menu items, the table cells, the tabs, the accordion headers
   */
  readonly item?: UIThemeOverridePaddingValue;

  /**
   * The content of the panels: Surface, Accordion, the modal windows, Drawer, Toast
   */
  readonly container?: UIThemeOverridePaddingValue;
}

export type ThemePadding = keyof UIThemeOverridePadding;

export interface UIThemeOverrideFontSize {
  readonly small?: number;
  readonly normal?: number;
  readonly medium?: number;
  readonly large?: number;
}

/** When migrating an augmented theme, move extra sizes to UIThemeOverrideSizes
 * and extra radii to UIThemeOverrideRadius. Remove duplicate declarations of built-in tokens. */
export interface UIThemeOverrides {
  readonly sizes?: UIThemeOverrideSizes;
  readonly motion?: UIThemeOverrideMotion;
  /**
   * **Default:** `false`
   */
  readonly isDark?: boolean;

  readonly fontSize?: UIThemeOverrideFontSize;
  readonly typography?: UIThemeOverrideTypography;
  readonly focusRing?: UIThemeOverrideFocusRing;
  readonly elevation?: UIThemeOverrideElevation;
  readonly zIndex?: UIThemeOverrideZIndex;
  readonly shape?: UIThemeOverrideShape;
  readonly spacing?: UIThemeOverrideSpacing;
  readonly padding?: UIThemeOverridePadding;
  readonly color?: UIThemeOverrideColor;
}

/** Previously created themes are completed from their own colors and sizes.
 * When using module augmentation, remove built-in tokens, extend UIThemeOverrideSizes
 * and UIThemeOverrideRadius for custom keys and pass overrides through createTheme. */
const ThemeProvider: React.FC<ThemeProviderProps> = props => {
  const { children, theme } = props;

  return (
    <EmotionProvider theme={resolveTheme(theme ?? getDefaultTheme())}>{children}</EmotionProvider>
  );
};

export type CreateTheme = (overrides?: UIThemeOverrides) => UITheme;

/** Accept pre-token themes as well as fully resolved themes. */
export type ThemeInput = Omit<UIThemeOverrides, 'color'> & {
  readonly color?: Partial<UITheme['color']>;
};

export interface ThemeProviderProps {
  readonly children: React.ReactNode | readonly React.ReactNode[];
  readonly theme?: ThemeInput;
}

export default ThemeProvider;

/**
 * The theme of the kit is the theme of `@emotion/react`.
 * The augmentation ships with the package, so the consumers get the typed `theme`
 * in `styled` and `useTheme` without copying the declaration into their project
 */
declare module '@emotion/react' {
  export interface Theme extends UITheme {}
}
