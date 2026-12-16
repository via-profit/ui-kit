import styled from '../ThemeProvider/styled';
import { motionStyles } from '../ThemeProvider/tokens';
import { keyframes } from '@emotion/react';

import type { Size } from '../ThemeProvider/size';

// The size of the spinner before the `size` property (2em plus the ring), so nothing changes
export const DEFAULT_SIZE = '2.4em';

/** The named sizes of the spinner: `small` for inline places, `large` for the empty states */
const SPINNER_SIZES: Record<Size, string> = {
  small: '1.2em',
  medium: DEFAULT_SIZE,
  large: '4em',
};

export const toCssSize = (size: Size | number | string) => {
  if (typeof size === 'number') {
    return `${size}px`;
  }

  return size in SPINNER_SIZES ? SPINNER_SIZES[size as Size] : size;
};

const spin = keyframes`
    to {
        transform: rotate(360deg);
    }
`;

/**
 * The rotating circle shared by <Spinner> and <LoadingOverlay>.
 * A span, so the spinner can be placed inside phrasing content (e.g. a button)
 */
const SpinnerCircle = styled.span<{ readonly $size: string }>`
  ${motionStyles}
  display: block;
  box-sizing: border-box;
  width: ${({ $size }) => $size};
  height: ${({ $size }) => $size};
  /* The ring width follows the size, so the proportions stay the same */
  border: calc(${({ $size }) => $size} * 0.08) solid
    ${({ theme }) => theme.color.surface.darken(30).toString()};
  border-top-color: ${({ theme }) => theme.color.accentPrimary.toString()};
  border-radius: 50%;
  animation: ${spin} calc(var(--ui-slow) * 10 / 3) linear infinite;
`;

export default SpinnerCircle;
