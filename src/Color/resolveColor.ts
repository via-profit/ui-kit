import type { UITheme } from '../ThemeProvider';
import { Color } from './Color';
import type { ColorProp } from './ColorProp';

type Palette = UITheme['color'];
export const resolveColor = (
  color: ColorProp | undefined,
  c: Palette,
  fallback = c.accentPrimary,
): Color => {
  switch (color) {
    case undefined:
    case 'default':
      return fallback;
    case 'primary':
      return c.accentPrimary;
    case 'secondary':
      return c.accentSecondary;
    case 'muted':
      return c.muted;
    case 'info':
      return c.info;
    case 'error':
      return c.error;
    case 'warning':
      return c.warning;
    case 'success':
      return c.success;
    default:
      try {
        return Color.fromString(color);
      } catch {
        return fallback;
      }
  }
};
export const filledColors = (color: ColorProp | undefined, c: Palette, neutral = c.surface) => {
  if (color === undefined || color === 'default')
    return { $background: neutral, $color: c.textPrimary };
  const $background = resolveColor(color, c, neutral);
  const contrast = () => {
    switch (color) {
      case 'primary':
        return c.accentPrimaryContrast;
      case 'secondary':
        return c.accentSecondaryContrast;
      case 'muted':
        return c.mutedContrast;
      case 'info':
        return c.infoContrast;
      case 'error':
        return c.errorContrast;
      case 'warning':
        return c.warningContrast;
      case 'success':
        return c.successContrast;
      default:
        return $background.getContrast(c.textPrimary) > 5 ? c.textPrimary : c.surface;
    }
  };
  const text = contrast();
  // Keep the established accent pairs. For new roles ensure a legible foreground.
  const status = ['info', 'error', 'warning', 'success', 'muted'].includes(color);

  return {
    $background,
    $color: status && $background.getContrast(text) < 4.5 ? $background.getContrastColor() : text,
  };
};
