import React from 'react';
import { useTheme } from '../ThemeProvider/useTheme';

import Color from '../Color';
import type { ColorProp } from '../Color';

/**
 * Resolves the `color` property of the Checkbox to the Color instance
 */
const useCheckboxColor = (color: ColorProp | undefined): Color => {
  const theme = useTheme();

  return React.useMemo(() => {
    switch (true) {
      case color === 'secondary':
        return theme.color.accentSecondary;
      case typeof color === 'undefined':
      case color === 'default':
      case color === 'primary':
        return theme.color.accentPrimary;
      default:
        try {
          return Color.fromString(String(color));
        } catch (err) {
          console.warn(`invalid color value «${color}»`);

          return theme.color.accentPrimary;
        }
    }
  }, [color, theme.color]);
};

export default useCheckboxColor;
