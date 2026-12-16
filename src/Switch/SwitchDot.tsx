import React from 'react';
import styled from '../ThemeProvider/styled';

import { SwitchProps } from './index';
import Color from '../Color';
import useSwitchColor from './useSwitchColor';
import { motionStyles, elevation } from '../ThemeProvider/tokens';

export type SwitchDotProps = React.HTMLAttributes<HTMLSpanElement> & {
  /**
   * This prop allows you to provide switch state and control it. This property overrides internal component state
   */
  readonly checked: boolean;

  readonly color?: SwitchProps['color'];
};
type StyleProps = {
  readonly $color?: Color;
  readonly $checked: boolean;
};

const ToggleContainer = styled.span<StyleProps>`
  ${motionStyles}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background-color: transparent;
  vertical-align: middle;
  text-decoration: none;
  padding: 0.8rem;
  border-radius: 50%;
  position: absolute;
  top: 0px;
  left: 0px;
  z-index: 1;
  color: rgb(255, 255, 255);
  transition:
    left var(--ui-fast) var(--ui-easing) 0ms,
    transform var(--ui-fast) var(--ui-easing) 0ms;
  transform: ${({ $checked }) => ($checked ? 'translateX(1.5rem)' : 'translateX(0)')};
`;

const Dot = styled.span<StyleProps>`
  ${motionStyles}
  width: 1.4rem;
  height: 1.4rem;
  border-radius: 50%;
  box-shadow: ${({ theme }) => elevation(theme, 'control')};
  background-color: ${({ $color, $checked, theme }) => {
    switch (true) {
      case $checked:
        return $color ? $color.toString() : theme.color.accentPrimary.toString();
      default:
        return theme.isDark ? theme.color.textPrimary.toString() : theme.color.surface.toString();
    }
  }};
  &:before {
    content: '';
    position: absolute;
    width: 1.4rem;
    height: 1.4rem;
    border-radius: 50%;
    transition: all var(--ui-slow) var(--ui-easing);
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(0);
    background-color: ${({ $color, $checked, theme }) => {
      switch (true) {
        case $checked:
          return $color
            ? $color.alpha(0.2).toString()
            : theme.color.accentPrimary.alpha(0.2).toString();
        default:
          return theme.color.textPrimary.alpha(0.2).toString();
      }
    }};
  }
  &:after {
    content: '';
    position: absolute;
    width: 1.4rem;
    height: 1.4rem;
    border-radius: 50%;
    transition: all var(--ui-slow) var(--ui-easing);
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(0);
    background-color: ${({ $color, $checked, theme }) => {
      switch (true) {
        case $checked:
          return $color
            ? $color.alpha(0.1).toString()
            : theme.color.accentPrimary.alpha(0.1).toString();
        default:
          return theme.color.textPrimary.alpha(0.1).toString();
      }
    }};
  }
`;

const SwitchDot: React.ForwardRefRenderFunction<HTMLSpanElement, SwitchDotProps> = (props, ref) => {
  const { children, color, checked, ...nativeProps } = props;
  const $color = useSwitchColor(color);

  return (
    <ToggleContainer
      data-switch-thumb=""
      {...nativeProps}
      ref={ref}
      $color={$color}
      $checked={checked}
    >
      <Dot data-switch-dot="" $color={$color} $checked={checked}>
        {children}
      </Dot>
    </ToggleContainer>
  );
};

export default React.forwardRef(SwitchDot);
