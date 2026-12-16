import React from 'react';
import styled from '../ThemeProvider/styled';

import { AnchorPos } from '../Popper';
import { css } from '@emotion/react';
import { motionStyles, elevation } from '../ThemeProvider/tokens';

export interface MenuListProps extends React.HTMLAttributes<HTMLDivElement> {
  readonly isOpen: boolean;
  readonly anchorPos: AnchorPos;
  readonly maxWidth?: number | string;
  /**
   * The maximum height of the list: the longer list scrolls. Default: `18em`
   */
  readonly maxHeight?: number | string;
}

const StyledMenuList = styled.div<{
  $isOpen: boolean;
  $anchorPos?: AnchorPos;
  $maxWidth?: number | string;
  $maxHeight?: number | string;
}>`
  ${motionStyles}
  display: flex;
  flex-direction: column;
  transition: opacity var(--ui-fast) var(--ui-easing);
  opacity: ${props => (props.$isOpen ? 1 : 0)};
  background-color: ${({ theme }) => theme.color.surface.toString()};
  border-radius: ${({ theme }) => theme.shape.radius.md};
  box-shadow: ${({ theme }) => elevation(theme, 'popup')};

  ${({ $maxWidth }) => {
    if (typeof $maxWidth === 'number') {
      return css`
        max-width: ${$maxWidth}px;
      `;
    }

    if (typeof $maxWidth === 'string') {
      return css`
        max-width: ${$maxWidth};
      `;
    }

    return undefined;
  }};
  &:focus {
    outline-style: solid;
    outline-width: 0.14em;
    outline-color: ${({ theme }) => theme.color.accentPrimary.toString()};
  }

  & ::-webkit-scrollbar {
    width: 0.6rem;
    height: 0.6rem;
  }

  & ::-webkit-scrollbar-corner {
    background: none;
  }

  & ::-webkit-scrollbar-track {
    background: ${({ theme }) =>
      theme.isDark
        ? theme.color.backgroundPrimary.darken(10).toString()
        : theme.color.backgroundPrimary.darken(5).toString()};
  }

  & ::-webkit-scrollbar-thumb {
    background: ${({ theme }) =>
      theme.isDark
        ? theme.color.backgroundSecondary.lighten(30).toString()
        : theme.color.backgroundSecondary.darken(30).toString()};
    border-radius: 0.3rem;
  }

  & ::-webkit-scrollbar-thumb:horizontal:hover,
  & ::-webkit-scrollbar-thumb:vertical:hover {
    background: ${({ theme }) => theme.color.accentPrimary.toString()};
  }

  box-sizing: border-box;
  overflow-y: auto;
  padding: 0.4em;
  max-height: ${({ $maxHeight = '18em' }) =>
    typeof $maxHeight === 'number' ? `${$maxHeight}px` : $maxHeight};
`;

export const MenuList = React.forwardRef(
  (props: MenuListProps, ref: React.ForwardedRef<HTMLDivElement>) => {
    const { isOpen, anchorPos, maxWidth, maxHeight, children, ...nativeProps } = props;

    return (
      <StyledMenuList
        tabIndex={-1}
        $isOpen={isOpen}
        $maxWidth={maxWidth}
        $maxHeight={maxHeight}
        $anchorPos={anchorPos}
        {...nativeProps}
        ref={ref}
      >
        {children}
      </StyledMenuList>
    );
  },
);

MenuList.displayName = 'MenuList';

export default MenuList;
