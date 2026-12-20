import React from 'react';
import styled from '../ThemeProvider/styled';
import { sizeValue } from '../ThemeProvider/size';
import { motionStyles, themeFocusRing } from '../ThemeProvider/tokens';

import type { QuantitySelectorSize } from './QuantitySelectorContainer';

export type QuantitySelectorButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  readonly size: QuantitySelectorSize;

  /**
   * True while the long press is active: sets `data-pressed="true"`
   */
  readonly pressed?: boolean;
};

type StyledProps = {
  readonly $size: QuantitySelectorSize;
};

const StyledButton = styled.button<StyledProps>`
  ${motionStyles}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  box-sizing: border-box;
  min-width: ${({ theme }) => theme.sizes.touch};
  min-height: ${({ theme }) => theme.sizes.touch};
  padding: 0
    ${({ $size }) => sizeValue($size, { small: '0.35em', medium: '0.5em', large: '0.65em' })};
  margin: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.shape.radius.sm};
  background: transparent;
  color: inherit;
  font-family: inherit;
  font-size: 1em;
  font-weight: 500;
  line-height: 1;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  cursor: ${({ disabled }) => (disabled ? 'default' : 'pointer')};
  transition:
    background-color var(--ui-fast) var(--ui-easing),
    color var(--ui-fast) var(--ui-easing);
  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.color.accentPrimary.alpha(0.08).toString()};
  }
  &:active:not(:disabled),
  &[data-pressed='true'] {
    background-color: ${({ theme }) => theme.color.accentPrimary.alpha(0.16).toString()};
  }
  &:disabled {
    color: ${({ theme }) => theme.color.textDisabled.toString()};
  }
  ${({ theme }) => themeFocusRing(theme)}
`;

export const QuantitySelectorButton = React.forwardRef(
  (props: QuantitySelectorButtonProps, ref: React.ForwardedRef<HTMLButtonElement>) => {
    const { size, pressed = false, children, ...nativeProps } = props;

    return (
      <StyledButton
        {...nativeProps}
        type="button"
        $size={size}
        data-pressed={pressed ? 'true' : undefined}
        data-disabled={nativeProps.disabled ? 'true' : undefined}
        ref={ref}
      >
        {children}
      </StyledButton>
    );
  },
);

QuantitySelectorButton.displayName = 'QuantitySelectorButton';

export default QuantitySelectorButton;
