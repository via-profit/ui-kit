import React from 'react';
import styled from '../ThemeProvider/styled';
import { motionStyles } from '../ThemeProvider/tokens';
import type { Size } from '../ThemeProvider/size';
import type { ColorProp } from '../Color';

/** The built-in sizes of the avatar; any other string is used as a CSS length */
export type AvatarSize = Size | (string & Record<never, never>);

const AVATAR_SIZES: Record<Size, string> = {
  small: '2em',
  medium: '2.5em',
  large: '3.5em',
};

const resolveAvatarSize = (size?: AvatarSize): string => {
  if (!size) {
    return AVATAR_SIZES.medium;
  }

  return size in AVATAR_SIZES ? AVATAR_SIZES[size as Size] : size;
};

export type AvatarContainerProps = React.HTMLAttributes<HTMLSpanElement> & {
  /**
   * You can pass the primary, default, secondary name of the colors or your specified color value
   */
  readonly color?: ColorProp;
  /**
   * Avatar size: `small` (2em), `medium` (2.5em), `large` (3.5em)
   * or any CSS length (`'48px'`, `'3rem'`)\
   * \
   * **Default**: `medium`
   */
  readonly size?: AvatarSize;
};

type StyledProps = {
  readonly $size: string;
};

const StyledAvatar = styled.span<StyledProps>`
  ${motionStyles}
  font-size: 1em;
  border-width: 0;
  outline-style: solid;
  outline-color: transparent;
  outline-width: 0.14em;
  transition: all var(--ui-normal) var(--ui-easing) 0s;
  background: none;
  position: relative;
  width: ${({ $size }) => $size};
  height: ${({ $size }) => $size};
  display: inline-flex;
  align-items: center;
  color: ${({ theme }) => theme.color.textPrimary.toString()};
`;

const AvatarContainer: React.ForwardRefRenderFunction<HTMLSpanElement, AvatarContainerProps> = (
  props,
  ref,
) => {
  // The color is applied by <Avatar>, it must not reach the DOM as an attribute
  const { children, size, color, ...nativeProps } = props;

  return (
    <StyledAvatar {...nativeProps} $size={resolveAvatarSize(size)} ref={ref}>
      {children}
    </StyledAvatar>
  );
};

export default React.forwardRef(AvatarContainer);
