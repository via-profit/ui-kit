import React from 'react';
import styled from '../ThemeProvider/styled';
import { css } from '@emotion/react';
import { motionStyles, themePadding } from '../ThemeProvider/tokens';

export type MenuItemProps = React.HTMLAttributes<HTMLDivElement> & {
  /**
   * Selected flag
   */
  readonly selected: boolean;

  /**
   * Hovered flag
   */
  readonly hovered: boolean;

  /**
   * React key
   */
  readonly key: React.Key;

  /**
   * Icon or another JSX element placed before button label
   */
  readonly startIcon?: React.ReactNode;
};

const StyledMenuItem = styled.div<{ selected?: boolean; hovered?: boolean }>`
  ${motionStyles}
  cursor: pointer;
  user-select: none;
  display: flex;
  align-items: center;
  padding: ${({ theme }) => {
    const { y, x } = themePadding(theme, 'item');

    return `${y} ${x}`;
  }};
  transition: all var(--ui-slow) var(--ui-easing);
  border-radius: ${({ theme }) => theme.shape.radius.sm};
  background-color: ${({ theme, selected, hovered }) => {
    if (selected && hovered) {
      return theme.color.accentPrimary.darken(0.1).toString();
    }
    if (selected) {
      return theme.color.accentPrimary.toString();
    }
    if (hovered) {
      return theme.color.surface.darken(40).toString();
    }

    return 'inherit';
  }};
  color: ${({ theme, selected }) => {
    if (selected) {
      return theme.color.accentPrimaryContrast.toString();
    }

    return theme.color.textPrimary.toString();
  }};
  ${({ selected }) =>
    selected &&
    css`
      & mark {
        color: inherit;
      }
    `}
`;

const ItemIconWrapper = styled.span`
  margin-right: 0.5em;
`;

export const MenuItem = React.forwardRef((props: MenuItemProps, ref: React.Ref<HTMLDivElement>) => {
  const {
    children,
    selected,
    hovered,
    onMouseEnter,
    onMouseLeave,
    onClick,
    startIcon,
    ...nativeProps
  } = props;

  const renderStartIcon = React.useCallback(() => {
    if (!startIcon) {
      return null;
    }

    return <ItemIconWrapper>{startIcon}</ItemIconWrapper>;
  }, [startIcon]);

  return (
    <StyledMenuItem
      {...nativeProps}
      ref={ref}
      onMouseLeave={onMouseLeave}
      onMouseEnter={onMouseEnter}
      onClick={onClick}
      role={nativeProps.role ?? 'option'}
      aria-selected={nativeProps.role === 'menuitem' ? undefined : selected}
      selected={selected}
      hovered={hovered}
    >
      {renderStartIcon()}
      {children}
    </StyledMenuItem>
  );
});

MenuItem.displayName = 'MenuItem';

export default MenuItem;
