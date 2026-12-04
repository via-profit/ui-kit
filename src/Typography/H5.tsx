import React from 'react';
import styled from '../ThemeProvider/styled';

export type H5Props = React.HTMLAttributes<HTMLHeadingElement>;

const Styled = styled.h5`
  font-size: 1em;
  font-weight: 500;
  color: currentColor;
`;

const H5: React.ForwardRefRenderFunction<HTMLHeadingElement, H5Props> = (props, ref) => {
  const { children, ...nativeProps } = props;

  return (
    <Styled {...nativeProps} ref={ref}>
      {children}
    </Styled>
  );
};

export default React.forwardRef(H5);
