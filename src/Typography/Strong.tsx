import React from 'react';
import styled from '../ThemeProvider/styled';

export type StrongProps = React.HTMLAttributes<HTMLElement>;

const Styled = styled.strong`
  ${({ theme }) => theme.typography.strong}
  color: currentColor;
`;

const Strong: React.ForwardRefRenderFunction<HTMLElement, StrongProps> = (props, ref) => {
  const { children, ...nativeProps } = props;

  return (
    <Styled {...nativeProps} ref={ref}>
      {children}
    </Styled>
  );
};

export default React.forwardRef(Strong);
