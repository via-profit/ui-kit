import React from 'react';
import styled from '../ThemeProvider/styled';

export type H1Props = React.HTMLAttributes<HTMLHeadingElement>;

const Styled = styled.h1`
  ${({ theme }) => theme.typography.h1}
  color: currentColor;
`;

const H1: React.ForwardRefRenderFunction<HTMLHeadingElement, H1Props> = (props, ref) => {
  const { children, ...nativeProps } = props;

  return (
    <Styled {...nativeProps} ref={ref}>
      {children}
    </Styled>
  );
};

export default React.forwardRef(H1);
