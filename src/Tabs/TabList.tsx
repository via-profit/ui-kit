import { useUiMessages } from '../UiMessagesProvider';
import React from 'react';
import styled from '../ThemeProvider/styled';
import { css } from '@emotion/react';

import { TabsOrientation, TabsVariant, useTabsContext } from './context';
import useDragToScroll from '../utils/useDragToScroll';
import getTabScrollDelta from './getTabScrollDelta';
import { themeFocusRing } from '../ThemeProvider/tokens';

export type TabListProps = React.HTMLAttributes<HTMLDivElement>;

const ScrollContainer = styled.div<{ $variant: TabsVariant }>`
  display: ${({ $variant }) => ($variant === 'segmented' ? 'inline-flex' : 'flex')};
  align-items: stretch;
  min-width: 0;
  max-width: 100%;
`;

const ScrollButton = styled.button<{ $allowMobile: boolean }>`
  flex: 0 0 2em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.shape.radius.md};
  background: none;
  color: ${({ theme }) => theme.color.textSecondary.toString()};
  font: inherit;
  cursor: pointer;
  &:dir(rtl) {
    --tabs-arrow-transform: rotate(180deg);
  }
  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.color.textPrimary.alpha(0.05).toString()};
  }
  &:disabled {
    opacity: 0.3;
    cursor: default;
  }
  ${({ $allowMobile }) =>
    !$allowMobile &&
    css`
      @media (max-width: 599.95px) {
        display: none;
      }
    `}
  ${({ theme }) => themeFocusRing(theme)}
`;

const StyledList = styled.div<{
  $orientation: TabsOrientation;
  $variant: TabsVariant;
  $scrollable: boolean;
  $visibleScrollbar: boolean;
  $canDrag: boolean;
  $dragging: boolean;
}>`
  display: flex;
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
  gap: 0.25em;
  cursor: ${({ $canDrag }) => ($canDrag ? 'grab' : 'auto')};
  ${({ $dragging }) =>
    $dragging &&
    css`
      &,
      & * {
        cursor: grabbing !important;
      }
    `}
  ${({ $orientation, $scrollable, $visibleScrollbar }) =>
    $orientation === 'vertical'
      ? css`
          flex-direction: column;
          flex-shrink: 0;
        `
      : css`
          flex-direction: row;
          flex: 1 1 auto;
          overflow-x: ${$scrollable ? 'auto' : 'hidden'};
          ${!$visibleScrollbar &&
          css`
            scrollbar-width: none;
            &::-webkit-scrollbar {
              display: none;
            }
          `}
        `}
  ${({ theme, $orientation, $variant }) =>
    $variant === 'segmented'
      ? css`
          /* The tray: the tabs lie in the pale rounded plate */
          ${$orientation === 'horizontal' &&
          css`
            align-self: flex-start;
            display: inline-flex;
            max-width: 100%;
          `}
          padding: 0.25em;
          border-radius: ${'calc(' + theme.shape.radius.md + ' * 1.25)'};
          background-color: ${theme.color.textPrimary.alpha(0.05).toString()};
        `
      : $orientation === 'vertical'
        ? css`
            border-right: 1px solid ${theme.color.textPrimary.alpha(0.1).toString()};
          `
        : css`
            border-bottom: 1px solid ${theme.color.textPrimary.alpha(0.1).toString()};
          `}
`;

const getEnabledTabs = (list: HTMLElement) =>
  Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]')).filter(
    tab => tab.closest('[role="tablist"]') === list && !tab.hasAttribute('disabled'),
  );

const TabList: React.ForwardRefRenderFunction<HTMLDivElement, TabListProps> = (props, ref) => {
  const messages = useUiMessages();
  const {
    children,
    onKeyDown,
    onScroll,
    onPointerDown,
    onClickCapture,
    onDragStart,
    ...nativeProps
  } = props;
  const {
    orientation,
    variant,
    activation,
    value,
    isUncontrolledEmpty,
    selectInitial,
    scrollable,
    dragToScroll,
    scrollButtons,
    allowScrollButtonsMobile,
    visibleScrollbar,
  } = useTabsContext('TabList');
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [scrollState, setScrollState] = React.useState({
    overflow: false,
    start: false,
    end: false,
  });
  const horizontal = orientation === 'horizontal';
  const showButtons =
    horizontal &&
    scrollable &&
    (scrollButtons === true || (scrollButtons === 'auto' && scrollState.overflow));
  const listRef = React.useRef<HTMLDivElement | null>(null);

  const drag = useDragToScroll({
    ref: listRef,
    enabled: horizontal && scrollable && dragToScroll,
  });

  React.useImperativeHandle(ref, () => listRef.current as HTMLDivElement);

  const updateScrollState = React.useCallback(() => {
    const list = listRef.current;
    const container = containerRef.current;
    if (!list || !container) {
      return;
    }
    const tabs = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]')).filter(
      tab => tab.closest('[role="tablist"]') === list,
    );
    const bounds = list.getBoundingClientRect();
    const rtl = getComputedStyle(list).direction === 'rtl';
    const first = tabs[0]?.getBoundingClientRect();
    const last = tabs[tabs.length - 1]?.getBoundingClientRect();
    const next = {
      // Compare with the whole row so auto buttons disappear once their space is no longer needed.
      overflow: list.scrollWidth > container.clientWidth + 1,
      start: !!first && (rtl ? first.right > bounds.right + 1 : first.left < bounds.left - 1),
      end: !!last && (rtl ? last.left < bounds.left - 1 : last.right > bounds.right + 1),
    };
    setScrollState(previous =>
      previous.overflow === next.overflow &&
      previous.start === next.start &&
      previous.end === next.end
        ? previous
        : next,
    );
  }, []);

  const revealTab = React.useCallback(
    (tab: HTMLElement, animate = true) => {
      const list = listRef.current;
      if (!list || !horizontal || !scrollable || list.scrollWidth <= list.clientWidth + 1) {
        return;
      }
      const tabs = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]')).filter(
        item => item.closest('[role="tablist"]') === list,
      );
      const index = tabs.indexOf(tab);
      const rtl = getComputedStyle(list).direction === 'rtl';
      const previous = tabs[index - 1]?.getBoundingClientRect();
      const next = tabs[index + 1]?.getBoundingClientRect();
      const bounds = list.getBoundingClientRect();
      const viewport = {
        left: bounds.left + list.clientLeft,
        right: bounds.left + list.clientLeft + list.clientWidth,
        width: list.clientWidth,
      };
      const delta = getTabScrollDelta(
        viewport,
        tab.getBoundingClientRect(),
        rtl ? next : previous,
        rtl ? previous : next,
        rtl,
      );
      if (delta) {
        list.scrollBy({
          left: delta,
          behavior:
            animate && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
              ? 'smooth'
              : 'instant',
        });
      }
    },
    [horizontal, scrollable],
  );

  // Geometry updates must not reset a position chosen by manual scrolling.
  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!horizontal || !list) return undefined;
    updateScrollState();
    const resize = new ResizeObserver(updateScrollState);
    const observe = () => {
      resize.disconnect();
      resize.observe(list);
      if (containerRef.current) resize.observe(containerRef.current);
      Array.from(list.children).forEach(child => resize.observe(child));
    };
    observe();
    const mutation = new MutationObserver(() => {
      observe();
      updateScrollState();
    });
    mutation.observe(list, { childList: true, subtree: true, characterData: true });

    return () => {
      resize.disconnect();
      mutation.disconnect();
    };
  }, [horizontal, children, showButtons, updateScrollState]);

  const lastReveal = React.useRef<{ value: typeof value; tab: HTMLElement } | null>(null);
  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !horizontal || !scrollable) return;
    const selected = getEnabledTabs(list).find(tab => tab.getAttribute('aria-selected') === 'true');
    if (!selected) {
      lastReveal.current = null;

      return;
    }
    // Auto buttons change the viewport width on the initial overflow render.
    if (
      scrollButtons === 'auto' &&
      !showButtons &&
      containerRef.current &&
      list.scrollWidth > containerRef.current.clientWidth + 1
    )
      return;
    if (lastReveal.current?.value !== value || lastReveal.current?.tab !== selected) {
      revealTab(selected, lastReveal.current !== null);
      lastReveal.current = { value, tab: selected };
    }
  });

  const scroll = (direction: number) => {
    const list = listRef.current;
    if (list) {
      const rtl = getComputedStyle(list).direction === 'rtl';
      list.scrollBy({
        left: direction * (rtl ? -1 : 1) * list.clientWidth * 0.8,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      });
    }
  };

  // The tab order needs one focusable tab. Normally it is the selected one,
  // without it — the first enabled tab
  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }

    const tabs = getEnabledTabs(list);
    if (isUncontrolledEmpty && tabs[0]) {
      selectInitial(tabs[0].dataset.tabValue as string);

      return;
    }

    // Set on every tab: the first tab may keep 0 from the previous render without a selected tab
    const focusable = tabs.find(tab => tab.getAttribute('aria-selected') === 'true') || tabs[0];
    tabs.forEach(tab => {
      tab.tabIndex = tab === focusable ? 0 : -1;
    });
  });

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = event => {
    onKeyDown?.(event);

    const list = listRef.current;
    if (event.defaultPrevented || !list) {
      return;
    }

    const tabs = getEnabledTabs(list);
    const index = tabs.indexOf(document.activeElement as HTMLElement);
    if (index === -1) {
      return;
    }

    const rtl = getComputedStyle(list).direction === 'rtl';
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    let nextIndex: number;

    switch (event.key) {
      case prevKey:
        nextIndex = (index - 1 + tabs.length) % tabs.length;
        break;
      case nextKey:
        nextIndex = (index + 1) % tabs.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();

    const target = tabs[nextIndex];
    target.focus({ preventScroll: true });
    if (activation === 'manual' || target.dataset.tabValue === value) revealTab(target);
    if (activation === 'auto' && target.dataset.tabValue !== value) {
      target.click();
    }
  };

  const list = (
    <StyledList
      role="tablist"
      aria-orientation={orientation}
      {...nativeProps}
      onPointerDown={event => {
        onPointerDown?.(event);
        drag.handlers.onPointerDown(event);
      }}
      onClickCapture={event => {
        drag.handlers.onClickCapture(event);
        if (!event.defaultPrevented) onClickCapture?.(event);
      }}
      onDragStart={event => {
        onDragStart?.(event);
        if (!event.defaultPrevented) drag.handlers.onDragStart(event);
      }}
      onKeyDown={handleKeyDown}
      onScroll={event => {
        updateScrollState();
        onScroll?.(event);
      }}
      $canDrag={horizontal && scrollable && dragToScroll && (scrollState.start || scrollState.end)}
      $dragging={drag.isDragging}
      $orientation={orientation}
      $variant={variant}
      $scrollable={scrollable}
      $visibleScrollbar={visibleScrollbar}
      ref={listRef}
    >
      {children}
    </StyledList>
  );

  if (!horizontal) {
    return list;
  }

  return (
    <ScrollContainer ref={containerRef} $variant={variant}>
      {showButtons && (
        <ScrollButton
          type="button"
          aria-label={messages.scrollTabsBack}
          disabled={!scrollState.start}
          $allowMobile={allowScrollButtonsMobile}
          onClick={() => scroll(-1)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
            style={{ transform: 'var(--tabs-arrow-transform)' }}
          >
            <path d="m14 6-6 6 6 6" />
          </svg>
        </ScrollButton>
      )}
      {list}
      {showButtons && (
        <ScrollButton
          type="button"
          aria-label={messages.scrollTabsForward}
          disabled={!scrollState.end}
          $allowMobile={allowScrollButtonsMobile}
          onClick={() => scroll(1)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
            style={{ transform: 'var(--tabs-arrow-transform)' }}
          >
            <path d="m10 6 6 6-6 6" />
          </svg>
        </ScrollButton>
      )}
    </ScrollContainer>
  );
};

export default React.forwardRef(TabList);
