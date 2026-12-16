import React from 'react';
import { useTheme } from '../ThemeProvider/useTheme';
import { resolveColor, type ColorProp } from '../Color';

const useSwitchColor = (color?: ColorProp) => {
  const theme = useTheme();

  return React.useMemo(() => resolveColor(color, theme.color), [color, theme.color]);
};
export default useSwitchColor;
