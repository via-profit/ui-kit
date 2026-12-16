import { it, expect } from 'vitest';
import { createTheme, createDarkTheme } from '../ThemeProvider';
import { filledColors, resolveColor } from './resolveColor';

it('resolves status roles, custom colors and readable text', () => {
  for (const { color } of [createTheme(), createDarkTheme()]) {
    for (const role of ['error', 'success', 'info', 'warning', 'muted'] as const) {
      const { $background, $color } = filledColors(role, color);
      expect($background).toBe(role === 'muted' ? color.textSecondary : color[role]);
      expect($background.getContrast($color)).toBeGreaterThanOrEqual(4.5);
    }
    expect(resolveColor('#123456', color).toHexString()).toContain('123456');
  }
});
