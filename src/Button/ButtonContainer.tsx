import React from 'react';
import styled from '../ThemeProvider/styled';
import { css, Theme } from '@emotion/react';
import {
  motionStyles,
  themeFocusRing,
  controlHeight,
  CONTROL_BORDER,
  CONTROL_LINE_HEIGHT,
} from '../ThemeProvider/tokens';
import { buttonVariantStyles, ButtonVariant } from './buttonVariants';
import type { ButtonGroupOrientation } from '../ButtonGroup/ButtonGroupContext';
import type { ColorProp } from '../Color';

export type ButtonContainerProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /**
   * You can pass the primary, default, secondary name of the colors or your specified color value
   */
  readonly color?: ColorProp;
  readonly loading?: boolean;
  readonly fullWidth?: boolean;

  /**
   * If true, then expect SVG icon as children. The button will be rendered as icon button
   * Example:
   * ```tsx
   * <Button iconOnly>
   *   <MyIconSVG />
   * </Button>
   * ```
   `
   */
  readonly iconOnly?: boolean;

  /**
   * The variant of the `<Button>`. Without it the button has no variant styles (the bare `ButtonBase`)
   */
  readonly variant?: ButtonVariant;

  /**
   * The orientation of the ButtonGroup the button is in
   */
  readonly groupOrientation?: ButtonGroupOrientation;
};

type StyledProps = {
  readonly $loading?: boolean;
  readonly $fullWidth?: boolean;
  readonly color?: ButtonContainerProps['color'];
  readonly iconOnly?: ButtonContainerProps['iconOnly'];
  readonly $variant?: ButtonVariant;
  readonly $group?: ButtonGroupOrientation;
};

/**
 * The outlined buttons and all the buttons of the ButtonGroup have a border.
 * The other ones get its width in the padding, so all the buttons have the same height
 */
const buttonPadding = ({ theme, $variant, $group }: StyledProps & { readonly theme: Theme }) => {
  const { y, x } = theme.padding.control;
  const hasBorder = $variant === 'outlined' || Boolean($group) || !$variant;

  return hasBorder ? `${y} ${x}` : `calc(${y} + ${CONTROL_BORDER}) calc(${x} + ${CONTROL_BORDER})`;
};

const StyledButton = styled.button<StyledProps>`
  ${motionStyles}
  ${({ $loading }) => $loading && { position: 'relative' }}
 ${({ $fullWidth, iconOnly }) =>
    $fullWidth && !iconOnly && { width: '100%', justifyContent: 'center' }}
  border-radius: ${({ theme }) => theme.shape.radius.md};
  padding: ${buttonPadding};
  min-height: ${({ theme }) => theme.sizes.control};
  line-height: ${CONTROL_LINE_HEIGHT};
  cursor: ${({ disabled }) => (disabled ? 'default' : 'pointer')};
  font-size: 1em;
  /* Buttons do not inherit the font by default */
  font-family: inherit;
  border-width: 0;
  outline-style: solid;
  outline-color: transparent;
  outline-width: 0.14em;
  /*
   * The colors only: the variants have different border and padding, a transition of the sizes
   * makes the button grow for a moment when the variant changes (the border width changes by whole pixels)
   */
  transition-property: color, background-color, border-color, box-shadow, outline-color;
  transition-duration: var(--ui-normal);
  transition-timing-function: var(--ui-easing);
  background: none;
  display: inline-flex;
  align-items: center;
  color: ${({ color, disabled, theme }) => {
    switch (true) {
      case disabled:
        return theme.color.textSecondary.alpha(0.8).toString();
      case !disabled && typeof color === 'undefined':
      default:
        return theme.color.textPrimary.toString();
    }
  }};
  ${({ iconOnly, theme }) =>
    iconOnly &&
    css`
      padding: 0;
      justify-content: center;
      box-sizing: border-box;
      width: ${controlHeight(theme)};
      height: ${controlHeight(theme)};
      border-radius: ${theme.shape.radius.lg};
    `}
  ${({ $variant, $group, color, disabled, theme }) =>
    $variant && buttonVariantStyles({ variant: $variant, color, disabled, group: $group, theme })}
  ${({ theme }) => themeFocusRing(theme)}
`;

const ButtonContainer: React.ForwardRefRenderFunction<HTMLButtonElement, ButtonContainerProps> = (
  props,
  ref,
) => {
  const { children, iconOnly, loading, fullWidth, variant, groupOrientation, ...nativeProps } =
    props;

  return (
    <StyledButton
      $loading={loading}
      $fullWidth={fullWidth}
      iconOnly={iconOnly}
      $variant={variant}
      $group={groupOrientation}
      {...nativeProps}
      ref={ref}
    >
      {children}
    </StyledButton>
  );
};

export default React.forwardRef(ButtonContainer);
