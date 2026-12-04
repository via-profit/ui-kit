import { useTheme as useEmotionTheme } from '@emotion/react';

import type { UITheme } from './index';
import { resolveTheme } from './theme';

/**
 * The theme of the nearest `ThemeProvider`, or the default theme without one.
 * Use it instead of `useTheme` from `@emotion/react`: the raw hook returns an empty object without a provider
 */
export const useTheme = (): UITheme => resolveTheme(useEmotionTheme());

export default useTheme;
