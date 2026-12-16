import type { DrawerSize } from './index';
import React from 'react';
import styled from '../../ThemeProvider/styled';
import { AnchorVariant } from './DrawerInner';
import { themePadding } from '../../ThemeProvider/tokens';

export type DrawerFooterProps = React.HTMLAttributes<HTMLDivElement> & {
  /**
   * Drawer position\
   * \
   * **Varians:** `bottom` `right` `left` `top`\
   * **Default:** `bottom`
   */
  readonly anchor: AnchorVariant;
  readonly size?: DrawerSize;
};

const StyledDrawerFooter = styled.div`
  padding: ${({ theme }) => {
    const { y, x } = themePadding(theme, 'container');

    return `calc(${y} / 2) ${x}`;
  }};
`;

const DrawerFooter: React.ForwardRefRenderFunction<HTMLDivElement, DrawerFooterProps> = (
  props,
  ref,
) => {
  const { children, size: _size, anchor: _anchor, ...nativeProps } = props;

  return (
    <StyledDrawerFooter {...nativeProps} ref={ref}>
      {children}
    </StyledDrawerFooter>
  );
};

export default React.forwardRef(DrawerFooter);
