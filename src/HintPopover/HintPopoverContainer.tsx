import React from 'react';
import styled from '../ThemeProvider/styled';
import { keyframes } from '@emotion/react';

import { motionStyles, elevation } from '../ThemeProvider/tokens';

export type HintPopoverContainerProps = React.HTMLAttributes<HTMLDivElement>;

const appear = keyframes`
  from {
    opacity: 0;
    transform: scale(0.96);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

const StyledContainer = styled.div`
  ${motionStyles}
  box-sizing: border-box;
  max-width: 22em;
  padding: 0.7em 0.9em;
  font-size: 0.875rem;
  font-weight: normal;
  line-height: 1.45;
  text-align: left;
  white-space: normal;
  overflow-wrap: break-word;
  color: ${({ theme }) => theme.color.textPrimary.toString()};
  background-color: ${({ theme }) => theme.color.surface.toString()};
  border-radius: ${({ theme }) => 'calc(' + theme.shape.radius.md + ' * 0.8)'};
  box-shadow: ${({ theme }) => elevation(theme, 'popup')};
  animation: ${appear} var(--ui-fast) var(--ui-easing);

  & p {
    margin: 0 0 0.5em;
  }

  & p:last-child {
    margin-bottom: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/**
 * The bubble with the content of the hint
 */
const HintPopoverContainer: React.ForwardRefRenderFunction<
  HTMLDivElement,
  HintPopoverContainerProps
> = (props, ref) => <StyledContainer {...props} ref={ref} />;

export default React.forwardRef(HintPopoverContainer);
