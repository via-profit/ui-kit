import React from 'react';
import styled from '../ThemeProvider/styled';
import { motionStyles } from '../ThemeProvider/tokens';

export type AvatarOnlineBadgeProps = React.HTMLAttributes<HTMLSpanElement>;

const OnlineBadge = styled.span`
  ${motionStyles}
  display: block;
  position: absolute;
  border-radius: 50%;
  bottom: 14%;
  right: 7%;
  width: 0.6em;
  height: 0.6em;
  transition: transform var(--ui-slow) var(--ui-easing) 0ms;
  transform: scale(1) translate(50%, 50%);
  transform-origin: 100% 100%;
  background-color: ${({ theme }) => theme.color.success.toString()};
`;

const AvatarOnlineBadge: React.ForwardRefRenderFunction<HTMLSpanElement, AvatarOnlineBadgeProps> = (
  props,
  ref,
) => {
  const { children, ...nativeProps } = props;

  return <OnlineBadge {...nativeProps} ref={ref} />;
};

export default React.forwardRef(AvatarOnlineBadge);
