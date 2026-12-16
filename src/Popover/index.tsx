import React from 'react';
import Popper, { PopperProps } from '../Popper';
import ClickOutside from '../ClickOutside';
import styled from '../ThemeProvider/styled';
import { elevation, useTheme } from '../ThemeProvider';
import TabManager from '../utils/TabManager';
import { containsTarget, tabThroughPopover } from '../utils/portals';

export type PopoverContainerProps = React.HTMLAttributes<HTMLDivElement> & {
  readonly noPadding?: boolean;
  readonly showArrow?: boolean;
};
export interface PopoverOverrides {
  readonly Container?: React.ComponentType<
    PopoverContainerProps & React.RefAttributes<HTMLDivElement>
  >;
}
export type PopoverProps = Omit<PopperProps, 'overrides' | 'onRequestClose'> & {
  readonly label?: string;
  readonly onRequestClose: (event?: MouseEvent | KeyboardEvent) => void;
  readonly noPadding?: boolean;
  readonly showArrow?: boolean;
  readonly overrides?: PopoverOverrides;
};
const Surface = styled.div<{ $bare?: boolean; $arrow?: boolean }>`
  position: relative;
  box-sizing: border-box;
  max-width: calc(100vw - 1em);
  background: ${({ theme }) => theme.color.surface.toString()};
  color: ${({ theme }) => theme.color.textPrimary.toString()};
  box-shadow: ${({ theme }) => elevation(theme, 'popup')};
  border-radius: ${({ theme }) => theme.shape.radius.md};
  padding: ${({ theme, $bare }) =>
    $bare ? '0' : theme.padding.container.y + ' ' + theme.padding.container.x};
  ${({ $arrow }) =>
    $arrow && {
      '&::before': {
        content: '""',
        position: 'absolute',
        background: 'inherit',
        width: '0.7em',
        height: '0.7em',
        transform: 'rotate(45deg)',
        pointerEvents: 'none',
      },
      '[data-popper-placement^="bottom"] > &::before': { top: '-0.35em', left: '50%' },
      '[data-popper-placement^="top"] > &::before': { bottom: '-0.35em', left: '50%' },
      '[data-popper-placement^="left"] > &::before': { right: '-0.35em', top: '50%' },
      '[data-popper-placement^="right"] > &::before': { left: '-0.35em', top: '50%' },
    }}
`;
export const PopoverContainer = React.forwardRef<HTMLDivElement, PopoverContainerProps>(
  function PopoverContainer(props, ref) {
    const { noPadding, showArrow, ...native } = props;

    return <Surface {...native} ref={ref} $bare={noPadding} $arrow={showArrow} />;
  },
);
/** Controlled non-modal popup. Use role="dialog" and label for interactive content.
 * Forward the ref of a custom Container. The trigger owns aria-expanded and aria-controls. */
const Popover = React.forwardRef<HTMLDivElement, PopoverProps>(function Popover(props, ref) {
  const theme = useTheme();
  const {
    anchorElement,
    isOpen,
    onRequestClose,
    autoFlip = true,
    viewportMargin = 8,
    children,
    showArrow,
    noPadding,
    overrides,
    label,
    offset = showArrow ? 8 : 0,
    zIndex = theme.zIndex.modal + 1,
    ...native
  } = props;
  const Container = overrides?.Container ?? PopoverContainer;
  const root = React.useRef<HTMLDivElement | null>(null);
  const setRoot = React.useCallback(
    (node: HTMLDivElement | null) => {
      root.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const lastAnchor = React.useRef<HTMLElement | null>(null);
  const restoreFocus = React.useRef(false);
  React.useEffect(() => {
    if (!isOpen || !anchorElement) {
      if (restoreFocus.current && lastAnchor.current?.isConnected)
        lastAnchor.current.focus({ preventScroll: true });
      restoreFocus.current = false;

      return undefined;
    }
    lastAnchor.current = anchorElement;
    const doc = anchorElement.ownerDocument;
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || !root.current) return;
      const modal = TabManager.getTopOfTheStack().stackElement?.container;
      if (modal && !containsTarget(modal, root.current)) return;
      if (event.key === 'Tab' && !modal) {
        tabThroughPopover(event, root.current, anchorElement);

        return;
      }
      if (event.key !== 'Escape') return;
      const popups = doc.querySelectorAll('[data-ui-popover]');
      if (popups[popups.length - 1] !== root.current) return;
      if (
        event.target instanceof Node &&
        !root.current.contains(event.target) &&
        containsTarget(root.current, event.target)
      )
        return;
      event.preventDefault();
      restoreFocus.current = true;
      onRequestClose(event);
    };
    doc.addEventListener('keydown', key);

    return () => doc.removeEventListener('keydown', key);
  }, [anchorElement, isOpen, onRequestClose]);
  if (!isOpen || !anchorElement) return null;

  return (
    <ClickOutside
      ignoreElements={[anchorElement]}
      onOutsideClick={event => {
        if (!root.current || !event || !(event instanceof MouseEvent)) return;
        if (event.target instanceof Node && containsTarget(root.current, event.target)) return;
        restoreFocus.current = false;
        onRequestClose(event);
      }}
    >
      <Popper
        {...native}
        data-ui-popover=""
        ref={setRoot}
        aria-label={native['aria-label'] ?? label}
        isOpen
        anchorElement={anchorElement}
        offset={offset}
        autoFlip={autoFlip}
        viewportMargin={viewportMargin}
        zIndex={zIndex}
      >
        <Container noPadding={noPadding} showArrow={showArrow}>
          {children}
        </Container>
      </Popper>
    </ClickOutside>
  );
});
export default Popover;
