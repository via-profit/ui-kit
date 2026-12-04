import React from 'react';
import styled from '../ThemeProvider/styled';
import { css } from '@emotion/react';
import { elevation } from '../ThemeProvider/tokens';

export type SurfaceContainerProps = React.HTMLAttributes<HTMLDivElement> & {
  readonly inline?: boolean;
  readonly rounded?: boolean;
  readonly noPadding?: boolean;
};

type StyledProps = {
  readonly $inline?: boolean;
  readonly $rounded?: boolean;
  readonly $noPadding?: boolean;
};

const StyledSurfaceContainer = styled.div<StyledProps>`
  display: ${({ $inline }) => ($inline ? 'inline-flex' : 'flex')};
  box-sizing: border-box;
  flex-direction: column;
  background: ${({ theme }) => theme.color.surface.toString()};
  color: ${({ theme }) => theme.color.textPrimary.toString()};
  box-shadow: ${({ theme }) => elevation(theme, 'surface')};
  border-radius: ${({ theme }) => theme.shape.radiusFactor}em;
  font-size: 1em;

  ${({ $rounded }) =>
    $rounded &&
    css`
      border-radius: 100%;
    `}

  ${({ $noPadding }) =>
    $noPadding &&
    css`
      /* The content reaches the edges, so it must follow the rounded corners */
      overflow: hidden;
    `}
`;

const SurfaceContainer: React.ForwardRefRenderFunction<HTMLDivElement, SurfaceContainerProps> = (
  props,
  ref,
) => {
  const { inline, children, rounded, noPadding, ...nativeProps } = props;

  return (
    <StyledSurfaceContainer
      $inline={inline}
      $rounded={rounded}
      $noPadding={noPadding}
      {...nativeProps}
      ref={ref}
    >
      {children}
    </StyledSurfaceContainer>
  );
};

export default React.forwardRef(SurfaceContainer);
