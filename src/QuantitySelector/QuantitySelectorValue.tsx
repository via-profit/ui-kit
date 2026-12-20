import React from 'react';
import styled from '../ThemeProvider/styled';
import { sizeValue } from '../ThemeProvider/size';
import { themeFocusRing } from '../ThemeProvider/tokens';

import type { QuantitySelectorSize } from './QuantitySelectorContainer';

export type QuantitySelectorValueProps = React.HTMLAttributes<HTMLSpanElement> & {
  readonly size: QuantitySelectorSize;
  readonly disabled: boolean;
  readonly readOnly: boolean;
};

type StyledProps = {
  readonly $size: QuantitySelectorSize;
  readonly $disabled: boolean;
};

const StyledValue = styled.span<StyledProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  box-sizing: border-box;
  /* The tabular digits and the width keep the value in place when its digit count changes */
  min-width: max(
    ${({ theme }) => theme.sizes.touch},
    ${({ $size }) => sizeValue($size, { small: '2.5em', medium: '2.75em', large: '3em' })}
  );
  padding-inline: 0.5em;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum';
  line-height: 1.2;
  cursor: ${({ $disabled }) => ($disabled ? 'default' : 'text')};
  user-select: text;
  -webkit-user-select: text;
  outline: 0;
  ${({ theme }) => themeFocusRing(theme)}
`;

export const QuantitySelectorValue = React.forwardRef(
  (props: QuantitySelectorValueProps, ref: React.ForwardedRef<HTMLSpanElement>) => {
    const { size, disabled, readOnly, children, ...nativeProps } = props;

    return (
      <StyledValue
        {...nativeProps}
        $size={size}
        $disabled={disabled}
        // The read-only value is still focusable and selectable for copying
        data-readonly={readOnly ? 'true' : undefined}
        ref={ref}
      >
        {children}
      </StyledValue>
    );
  },
);

QuantitySelectorValue.displayName = 'QuantitySelectorValue';

export default QuantitySelectorValue;
