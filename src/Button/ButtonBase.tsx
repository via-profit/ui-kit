import styled from '../ThemeProvider/styled';
import Spinner, { SpinnerProps } from '../LoadingIndicator/Spinner';
import React from 'react';

import IconWrapper, { ButtonIconWrapperProps } from './ButtonIconWrapper';
import TextWrapper, { ButtonTextWrapperProps } from './ButtonTextWrapper';
import Container, { ButtonContainerProps } from './ButtonContainer';

type ButtonNativeProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export interface ButtonBaseProps extends Omit<ButtonNativeProps, 'color'> {
  /**
   * Icon or another JSX element placed before button label\
   * Example:
   * ```tsx
   * <Button startIcon={<MyIconElement />}>
   *   Label
   * </Button>
   * ```
   */
  readonly startIcon?: React.JSX.Element;

  /**
   * Icon or another JSX element placed after button label
   * Example:
   * ```tsx
   * <Button endIcon={<MyIconElement />}>
   *   Label
   * </Button>
   * ```
   */
  readonly endIcon?: React.JSX.Element;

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
  readonly iconOnly?: ButtonContainerProps['iconOnly'];

  /**
   * The variant styles, set by `<Button variant>`. The bare `ButtonBase` has no variant
   */
  readonly variant?: ButtonContainerProps['variant'];

  /**
   * The orientation of the ButtonGroup the button is in
   */
  readonly groupOrientation?: ButtonContainerProps['groupOrientation'];

  /**
   * You can pass the primary, default, secondary name of the colors or your specified color value
   */
  readonly color?: ButtonContainerProps['color'];

  /**
   * Overridable components map
   */
  readonly loading?: boolean;
  readonly loadingText?: React.ReactNode;
  readonly fullWidth?: boolean;
  readonly overrides?: ButtonBaseOverrides;
}

export interface ButtonBaseOverrides {
  readonly Spinner?: React.ComponentType<SpinnerProps & React.RefAttributes<HTMLSpanElement>>;
  /**
   * Element container
   */
  readonly Container?: React.ComponentType<
    ButtonContainerProps & React.RefAttributes<HTMLButtonElement>
  >;
  /**
   * icon wrapper
   */
  readonly IconWrapper?: React.ComponentType<
    ButtonIconWrapperProps & React.RefAttributes<HTMLSpanElement>
  >;

  /**
   * text wrapper
   */
  readonly TextWrapper?: React.ComponentType<
    ButtonTextWrapperProps & React.RefAttributes<HTMLSpanElement>
  >;
}

const Busy = styled.span<{ $center: boolean }>`
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  inset-block: 0;
  inset-inline-start: 0;
  width: ${({ $center }) => ($center ? '100%' : '1em')};
  overflow: hidden;
`;
const BusyText = styled.span`
  font-size: 0.86em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;
const ButtonBase: React.ForwardRefRenderFunction<HTMLButtonElement, ButtonBaseProps> = (
  props,
  ref,
) => {
  const {
    children,
    loading = false,
    loadingText,
    fullWidth,
    onClick,
    disabled,
    startIcon,
    endIcon,
    color,
    overrides,
    iconOnly,
    type,
    variant,
    groupOrientation,
    ...nativeProps
  } = props;
  const overridesMap = React.useMemo(
    () => ({
      Spinner: overrides?.Spinner || Spinner,
      TextWrapper: overrides?.TextWrapper || TextWrapper,
      IconWrapper: overrides?.IconWrapper || IconWrapper,
      Container: overrides?.Container || Container,
    }),
    [overrides],
  );

  // Warn once when the combination appears, not on every render
  const isIconOnlyWithIcons =
    Boolean(iconOnly) &&
    ((typeof startIcon !== 'undefined' && startIcon !== null) ||
      (typeof endIcon !== 'undefined' && endIcon !== null));

  React.useEffect(() => {
    if (isIconOnlyWithIcons) {
      console.warn(
        'The «iconOnly» property should not be used simultaneously with «startIcon» and/or «endIcon»',
      );
    }
  }, [isIconOnlyWithIcons]);

  const replace = loading && (loadingText != null || Boolean(iconOnly));
  const hidden = replace ? { opacity: 0 } : undefined;

  return (
    <overridesMap.Container
      type={typeof type === 'undefined' ? 'button' : type}
      {...nativeProps}
      fullWidth={fullWidth}
      loading={loading}
      disabled={loading || disabled}
      aria-busy={loading || nativeProps['aria-busy']}
      onClick={
        loading
          ? event => {
              event.preventDefault();
              event.stopPropagation();
            }
          : onClick
      }
      color={color}
      iconOnly={iconOnly}
      variant={variant}
      groupOrientation={groupOrientation}
      ref={ref}
    >
      {typeof startIcon !== 'undefined' && startIcon !== null && (
        <overridesMap.IconWrapper
          style={hidden}
          aria-hidden={replace || undefined}
          position="start"
        >
          {startIcon}
        </overridesMap.IconWrapper>
      )}

      <overridesMap.TextWrapper
        aria-hidden={(replace && !iconOnly) || undefined}
        style={hidden}
        iconOnly={iconOnly}
      >
        {children}
      </overridesMap.TextWrapper>
      {typeof endIcon !== 'undefined' && endIcon !== null && (
        <overridesMap.IconWrapper style={hidden} aria-hidden={replace || undefined} position="end">
          {endIcon}
        </overridesMap.IconWrapper>
      )}
      {loading && (
        <Busy $center={replace}>
          <overridesMap.Spinner aria-hidden size="0.8em" fill={false} />
          {!iconOnly && loadingText != null && <BusyText>{loadingText}</BusyText>}
        </Busy>
      )}
    </overridesMap.Container>
  );
};

export default React.forwardRef(ButtonBase);
