import React from 'react';
import { css } from '@emotion/react';
import styled from '../ThemeProvider/styled';
import { sizeValue, type Size } from '../ThemeProvider/size';
import { motionStyles } from '../ThemeProvider/tokens';

export type QuantitySelectorSize = Size;
export type QuantitySelectorLayout = 'center' | 'value-left' | 'value-right';

export type QuantitySelectorContainerProps = React.HTMLAttributes<HTMLDivElement> & {
  readonly size: QuantitySelectorSize;
  readonly layout: QuantitySelectorLayout;
  readonly disabled: boolean;
  readonly readOnly: boolean;
};

type StyledProps = {
  readonly $size: QuantitySelectorSize;
  readonly $layout: QuantitySelectorLayout;
  readonly $disabled: boolean;
};

const StyledContainer = styled.div<StyledProps>`
  ${motionStyles}
  position: relative;
  display: inline-flex;
  align-items: stretch;
  box-sizing: border-box;
  vertical-align: middle;
  font-size: ${({ $size }) => sizeValue($size, { small: '0.8em', medium: '1em', large: '1.2em' })};
  line-height: 1.2;
  border: 1px solid ${({ theme }) => theme.color.border.toString()};
  border-radius: ${({ theme }) => theme.shape.radius.md};
  background-color: ${({ theme }) => theme.color.fieldBackground.toString()};
  color: ${({ theme, $disabled }) =>
    $disabled ? theme.color.textDisabled.toString() : theme.color.textPrimary.toString()};
  transition:
    border-color var(--ui-fast) var(--ui-easing),
    box-shadow var(--ui-fast) var(--ui-easing);
  ${({ $disabled, theme }) =>
    !$disabled &&
    css`
      &:focus-within {
        border-color: ${theme.color.accentPrimary.alpha(0.7).toString()};
      }
    `}
  /*
   * The DOM order is always [−] [value] [+]: it keeps the Tab order predictable.
   * The visual order is set by «order», and the flex row itself is mirrored in RTL,
   * so the layout needs no «direction» check
   */
  ${({ $layout }) =>
    $layout === 'value-left' &&
    css`
      & [data-quantity-selector-part='value'],
      & [data-quantity-selector-part='input'] {
        order: 1;
      }
      & [data-quantity-selector-part='decrease'] {
        order: 2;
      }
      & [data-quantity-selector-part='increase'] {
        order: 3;
      }
    `}
  ${({ $layout }) =>
    $layout === 'value-right' &&
    css`
      & [data-quantity-selector-part='decrease'] {
        order: 1;
      }
      & [data-quantity-selector-part='increase'] {
        order: 2;
      }
      & [data-quantity-selector-part='value'],
      & [data-quantity-selector-part='input'] {
        order: 3;
      }
    `}
`;

export const QuantitySelectorContainer = React.forwardRef(
  (props: QuantitySelectorContainerProps, ref: React.ForwardedRef<HTMLDivElement>) => {
    const { children, size, layout, disabled, readOnly, ...nativeProps } = props;

    return (
      <StyledContainer
        {...nativeProps}
        $size={size}
        $layout={layout}
        $disabled={disabled}
        data-layout={layout}
        data-disabled={disabled ? 'true' : undefined}
        data-readonly={readOnly ? 'true' : undefined}
        ref={ref}
      >
        {children}
      </StyledContainer>
    );
  },
);

QuantitySelectorContainer.displayName = 'QuantitySelectorContainer';

export default QuantitySelectorContainer;
