import React from 'react';
import { useTheme } from '../ThemeProvider/useTheme';

import Color from '../Color';

/**
 * Resolves the `color` property of the Tabs to the Color instance
 */
const useTabsColor = (color: 'default' | 'primary' | 'secondary' | string | undefined): Color => {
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

export default useTabsColor;
