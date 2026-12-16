import React from 'react';
import styled from '../../ThemeProvider/styled';
import { motionStyles } from '../../ThemeProvider/tokens';
import { css } from '@emotion/react';

import ModalInner, { ModalInnerProps } from '../BaseModal/ModalInner';
import useSwipeToClose from './useSwipeToClose';

export type AnchorVariant = 'bottom' | 'right' | 'left' | 'top';

export type DrawerInnerProps = ModalInnerProps &
  React.RefAttributes<HTMLDivElement> & {
    /**
     * Dialog unique ID
     */
    readonly dialogID: string;

    /**
     * Drawer position\
     * \
     * **Varians:** `bottom` `right` `left` `top`\
     * **Default:** `bottom`
     */
    readonly anchor: AnchorVariant;

    /**
     * Close the drawer by a swipe towards its edge\
     * \
     * **Default:** `false`
     */
    readonly swipeToClose?: boolean;
  };

/**
 * The grip on the side facing the page: shows that the drawer can be swiped
 * and lets a mouse drag it (elsewhere the mouse selects the text)
 */
const DrawerHandle = styled.div<{ $anchor: AnchorVariant }>`
  position: absolute;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  touch-action: none;

  &:active {
    cursor: grabbing;
  }

  &::before {
    content: '';
    border-radius: 1em;
    background-color: ${({ theme }) => theme.color.textPrimary.alpha(0.24).toString()};
  }

  ${({ $anchor }) => {
    switch ($anchor) {
      case 'top':
        return css`
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 4em;
          height: 1.25em;
          &::before {
            width: 2.5em;
            height: 0.25em;
          }
        `;
      case 'left':
        return css`
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 1.25em;
          height: 4em;
          &::before {
            width: 0.25em;
            height: 2.5em;
          }
        `;
      case 'right':
        return css`
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 1.25em;
          height: 4em;
          &::before {
            width: 0.25em;
            height: 2.5em;
          }
        `;
      case 'bottom':
      default:
        return css`
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 4em;
          height: 1.25em;
          &::before {
            width: 2.5em;
            height: 0.25em;
          }
        `;
    }
  }}
`;

const StyledDrawerBottomInner = styled(ModalInner)`
  ${motionStyles}
  position: fixed;
  margin: 0;
  left: 0;
  right: 0;
  bottom: -100%;
  max-height: 90%;
  opacity: 0;
  display: flex;
  flex-direction: column;
  z-index: ${({ theme }) => theme.zIndex.modal};
  background-color: ${({ theme }) => theme.color.surface.toString()};
  /* Only the corners facing the page are rounded: the others touch the edge of the window */
  border-radius: 0;
  border-top-left-radius: ${({ theme }) => theme.shape.radius.md};
  border-top-right-radius: ${({ theme }) => theme.shape.radius.md};
  transition:
    opacity var(--ui-fast) var(--ui-easing),
    bottom var(--ui-slow) var(--ui-easing);
  ${({ isOpen }) =>
    isOpen &&
    css`
      opacity: 1;
      bottom: 0;
      transition:
        opacity var(--ui-fast) var(--ui-easing),
        bottom var(--ui-slow) var(--ui-easing);
    `}
`;

const StyledDrawerTopInner = styled(ModalInner)`
  ${motionStyles}
  position: fixed;
  margin: 0;
  left: 0;
  right: 0;
  top: -100%;
  opacity: 0;
  max-height: 90%;
  display: flex;
  flex-direction: column;
  z-index: ${({ theme }) => theme.zIndex.modal};
  background-color: ${({ theme }) => theme.color.surface.toString()};
  /* Only the corners facing the page are rounded: the others touch the edge of the window */
  border-radius: 0;
  border-bottom-left-radius: ${({ theme }) => theme.shape.radius.md};
  border-bottom-right-radius: ${({ theme }) => theme.shape.radius.md};
  transition:
    top var(--ui-slow) var(--ui-easing),
    opacity var(--ui-fast) var(--ui-easing);
  ${({ isOpen }) =>
    isOpen &&
    css`
      opacity: 1;
      top: 0;
      transition:
        top var(--ui-slow) var(--ui-easing),
        opacity var(--ui-fast) var(--ui-easing);
    `}
`;

const StyledDrawerRightInner = styled(ModalInner)`
  ${motionStyles}
  position: fixed;
  margin: 0;
  right: -100%;
  top: 0;
  bottom: 0;
  opacity: 0;
  max-width: 90%;
  display: flex;
  flex-direction: column;
  z-index: ${({ theme }) => theme.zIndex.modal};
  background-color: ${({ theme }) => theme.color.surface.toString()};
  /* Only the corners facing the page are rounded: the others touch the edge of the window */
  border-radius: 0;
  border-top-left-radius: ${({ theme }) => theme.shape.radius.md};
  border-bottom-left-radius: ${({ theme }) => theme.shape.radius.md};
  transition:
    right var(--ui-slow) var(--ui-easing),
    opacity var(--ui-fast) var(--ui-easing);
  ${({ isOpen }) =>
    isOpen &&
    css`
      opacity: 1;
      right: 0;
      transition:
        right var(--ui-slow) var(--ui-easing),
        opacity var(--ui-fast) var(--ui-easing);
    `}
`;

const StyledDrawerLeftInner = styled(ModalInner)`
  ${motionStyles}
  position: fixed;
  margin: 0;
  left: -100%;
  top: 0;
  bottom: 0;
  opacity: 0;
  max-width: 90%;
  display: flex;
  flex-direction: column;
  z-index: ${({ theme }) => theme.zIndex.modal};
  background-color: ${({ theme }) => theme.color.surface.toString()};
  /* Only the corners facing the page are rounded: the others touch the edge of the window */
  border-radius: 0;
  border-top-right-radius: ${({ theme }) => theme.shape.radius.md};
  border-bottom-right-radius: ${({ theme }) => theme.shape.radius.md};
  transition:
    left var(--ui-slow) var(--ui-easing),
    opacity var(--ui-fast) var(--ui-easing);
  ${({ isOpen }) =>
    isOpen &&
    css`
      opacity: 1;
      left: 0;
      transition:
        left var(--ui-slow) var(--ui-easing),
        opacity var(--ui-fast) var(--ui-easing);
    `}
`;

const DrawerInner: React.ForwardRefRenderFunction<HTMLDivElement, DrawerInnerProps> = (
  props,
  ref,
) => {
  const { children, isOpen, anchor, onRequestClose, dialogID, swipeToClose, ...nativeProps } =
    props;
  const elementRef = React.useRef<HTMLDivElement | null>(null);
  React.useImperativeHandle(ref, () => elementRef.current as HTMLDivElement);

  const swipeHandlers = useSwipeToClose({
    elementRef,
    enabled: Boolean(swipeToClose),
    isOpen,
    anchor,
    onClose: onRequestClose,
  });

  const Element = React.useMemo(() => {
    switch (anchor) {
      case 'top':
        return StyledDrawerTopInner;
      case 'left':
        return StyledDrawerLeftInner;
      case 'right':
        return StyledDrawerRightInner;
      case 'bottom':
      default:
        return StyledDrawerBottomInner;
    }
  }, [anchor]);

  return (
    <Element
      role="dialog"
      aria-modal="true"
      isOpen={isOpen}
      id={`${dialogID}-description`}
      onRequestClose={onRequestClose}
      {...nativeProps}
      {...swipeHandlers}
      ref={elementRef}
    >
      {swipeToClose && <DrawerHandle $anchor={anchor} data-drawer-handle aria-hidden="true" />}
      {children}
    </Element>
  );
};

export default React.forwardRef(DrawerInner);
