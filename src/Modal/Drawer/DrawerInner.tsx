import type { DrawerSize } from './index';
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
    readonly size?: DrawerSize;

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

const Element = styled(ModalInner)<{ $side: AnchorVariant; $size?: DrawerSize }>`
  ${motionStyles}
  position:fixed;
  margin: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  opacity: ${({ isOpen }) => (isOpen ? 1 : 0)};
  ${({ theme, isOpen, $side, $size }) => {
    const vertical = $side === 'top' || $side === 'bottom';
    const r = theme.shape.radius.md;
    const radius = {
      top: ['0', '0', r, r],
      bottom: [r, r, '0', '0'],
      left: ['0', r, r, '0'],
      right: [r, '0', '0', r],
    }[$side].join(' ');
    const extent =
      $size &&
      {
        small: theme.sizes.popup,
        medium: theme.sizes.measureNarrow,
        large: theme.sizes.measure,
        full: '100%',
      }[$size];
    const max = $size === 'full' ? '100%' : '90%';

    return {
      ...(vertical
        ? { left: 0, right: 0, maxHeight: max, height: extent }
        : { top: 0, bottom: 0, maxWidth: max, width: extent }),
      [$side]: isOpen ? 0 : '-100%',
      borderRadius: radius,
      transition:
        'opacity var(--ui-fast) var(--ui-easing), ' + $side + ' var(--ui-slow) var(--ui-easing)',
    };
  }}
`;
const DrawerInner: React.ForwardRefRenderFunction<HTMLDivElement, DrawerInnerProps> = (
  props,
  ref,
) => {
  const { children, isOpen, anchor, size, onRequestClose, dialogID, swipeToClose, ...nativeProps } =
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

  return (
    <Element
      $side={anchor}
      $size={size}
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
