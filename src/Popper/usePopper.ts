import React from 'react';
import { PositionStrategy } from './PopperContainer';

/**
 * Base directions for popper positioning.
 * The popper is centered along the chosen side of the anchor.
 *
 * @example
 * ```tsx
 * type Direction = 'top' | 'bottom' | 'left' | 'right';
 * ```
 */
export type Direction = 'top' | 'left' | 'right' | 'bottom';

/**
 * Auto placements. With `autoFlip` the popper picks the first placement that fits in the viewport.
 * - `auto`: Tries all placements starting with the bottom ones
 * - `auto-top`, `auto-bottom`, `auto-left`, `auto-right`: Tries all placements starting with the specified side
 *
 * Without `autoFlip` `auto` works as `bottom`, `auto-top` as `top` and so on.
 *
 * @example
 * ```tsx
 * // Will try to place on top first, but will flip if needed
 * <Popper anchorPos="auto-top" autoFlip>...</Popper>
 * ```
 */
export type AutoModifier = 'auto' | 'auto-top' | 'auto-bottom' | 'auto-left' | 'auto-right';

/**
 * Placements that combine a side with an alignment along it:
 * - `start`/`end`: Aligns to the left/right edge of the anchor (text direction is not taken into account)
 * - `left`/`right`: Same as `start`/`end`
 * - `top`/`bottom`: Vertical alignment for the left and right sides
 * - `fill`: Stretches the popper to the anchor width
 *
 * @example
 * ```tsx
 * <Popper anchorPos="bottom-start">Below the anchor, aligned to its left edge</Popper>
 * <Popper anchorPos="left-top">Left of the anchor, aligned to its top edge</Popper>
 * <Popper anchorPos="bottom-fill">Below the anchor, as wide as the anchor</Popper>
 * ```
 */
export type Modifier =
  | 'top-start' // Top side, left edge
  | 'top-end' // Top side, right edge
  | 'top-left' // Same as top-start
  | 'top-right' // Same as top-end
  | 'bottom-end' // Bottom side, right edge
  | 'bottom-start' // Bottom side, left edge
  | 'bottom-right' // Same as bottom-end
  | 'bottom-left' // Same as bottom-start
  | 'left-top' // Left side, top edge
  | 'left-bottom' // Left side, bottom edge
  | 'right-top' // Right side, top edge
  | 'right-bottom' // Right side, bottom edge
  | 'bottom-fill' // Bottom side, anchor width
  | 'top-fill'; // Top side, anchor width

/**
 * Available placement options for the popper.
 * Combines basic directions, precise modifiers, and auto-placement options
 * to provide full control over popper positioning.
 *
 * Categories:
 * - **Basic directions**: `top`, `bottom`, `left`, `right` - Centered placement
 * - **Edge placements**: `top-start`, `top-end`, `bottom-start`, `bottom-end`
 *   and their aliases `top-left`, `top-right`, `bottom-left`, `bottom-right`
 * - **Side alignments**: `left-top`, `left-bottom`, `right-top`, `right-bottom` - Edge-aligned
 * - **Fill placements**: `top-fill`, `bottom-fill` - As wide as the anchor
 * - **Auto placements**: `auto`, `auto-top`, `auto-bottom`, `auto-left`, `auto-right` - Picked by `autoFlip`
 *
 * @default 'auto'
 * @example
 * ```tsx
 * // Basic centered placement
 * <Popper anchorPos="bottom">Centered below anchor</Popper>
 *
 * // Corner placement
 * <Popper anchorPos="top-right">Attached to top-right corner</Popper>
 *
 * // Auto placement with priority
 * <Popper anchorPos="auto-left" autoFlip>Try left first, then find best fit</Popper>
 * ```
 */
export type AnchorPos = Direction | Modifier | AutoModifier;

export interface UsePopperProps {
  readonly anchorElement: HTMLElement | null;
  readonly anchorPos?: AnchorPos;
  readonly alternativePlacements?: readonly AnchorPos[];
  readonly positionStrategy?: PositionStrategy;
  readonly autoFlip?: boolean;
  readonly offset?: number;
  readonly viewportMargin?: number;
  readonly isOpen?: boolean;
}

export interface UsePopperResult {
  readonly actualPlacement: AnchorPos;
  readonly style: React.CSSProperties | null;
  readonly popperRef: React.MutableRefObject<HTMLDivElement | null>;
  readonly isVisible: boolean;
  readonly calculatePosition: () => void;
  readonly scrollableAncestor: HTMLElement | Window | null;
  readonly setActualPlacement: React.Dispatch<React.SetStateAction<AnchorPos>>;
  readonly setStyle: React.Dispatch<React.SetStateAction<React.CSSProperties | null>>;
  readonly setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

/**
 * Finds the closest scrollable ancestor of an element.
 * A scrollable element is one that has overflow set to auto, scroll, or overlay
 * and has content that overflows, allowing scrolling.
 *
 * @param element - The element to start searching from
 * @param includeHidden - Whether to consider elements with overflow: hidden
 * @returns The closest scrollable ancestor or window if none found
 */
export const findScrollableAncestor = (
  element: HTMLElement | null,
  includeHidden: boolean = false,
): HTMLElement | Window | null => {
  if (!element) {
    return null;
  }

  // Helper to check if an element is scrollable
  const isScrollable = (el: HTMLElement): boolean => {
    const style = window.getComputedStyle(el);
    const overflow = style.overflow + style.overflowY + style.overflowX;

    // Check if element has overflow that enables scrolling
    const hasOverflow =
      overflow.includes('auto') ||
      overflow.includes('scroll') ||
      (includeHidden && overflow.includes('hidden'));

    if (!hasOverflow) {
      return false;
    }

    // Check if element actually has scrollable content
    return el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth;
  };

  // Start from parent (skip the element itself)
  let parent = element.parentElement;

  while (parent) {
    if (isScrollable(parent)) {
      return parent;
    }
    parent = parent.parentElement;
  }

  // If no scrollable ancestor found, return window (which is scrollable)
  return window;
};

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

export const usePopper = (props: UsePopperProps): UsePopperResult => {
  const {
    anchorElement,
    anchorPos = 'auto',
    positionStrategy = 'fixed',
    autoFlip = false,
    offset = 0,
    viewportMargin = 10,
    isOpen = false,
    alternativePlacements,
  } = props;
  const [actualPlacement, setActualPlacement] = React.useState<AnchorPos>(anchorPos);
  const [style, setStyle] = React.useState<React.CSSProperties | null>(null);
  const [isVisible, setIsVisible] = React.useState(false);
  const popperRef = React.useRef<HTMLDivElement | null>(null);

  // Finding the nearest scrollable ancestor
  const scrollableAncestor = React.useMemo(() => {
    if (!anchorElement || typeof window === 'undefined') {
      return null;
    }

    return findScrollableAncestor(anchorElement);
  }, [anchorElement]);

  // Reset actualPlacement only when the preferred placement itself changes.
  // Comparing with actualPlacement here would immediately revert every flip.
  const prevAnchorPosRef = React.useRef(anchorPos);
  React.useEffect(() => {
    if (prevAnchorPosRef.current !== anchorPos) {
      prevAnchorPosRef.current = anchorPos;
      setActualPlacement(anchorPos);
    }
  }, [anchorPos]);

  const getPositionStyle = React.useCallback(
    (props: {
      readonly place: AnchorPos;
      readonly anchorRect: DOMRect;
      readonly popperRect: DOMRect;
      readonly forViewportCheck?: boolean;
    }) => {
      const { place, anchorRect, popperRect, forViewportCheck = false } = props;
      const [direction, modifier = ''] = place.split('-');

      let left = anchorRect.left;
      let top = anchorRect.top;
      let width = undefined;

      // Calculating the position relative to the viewport
      switch (direction) {
        case 'top':
          top = anchorRect.top - popperRect.height - offset;
          if (modifier === 'fill') {
            left = anchorRect.left;
            width = anchorRect.width;
          } else if (modifier === 'left' || modifier === 'start') {
            left = anchorRect.left;
          } else if (modifier === 'right' || modifier === 'end') {
            left = anchorRect.right - popperRect.width;
          } else {
            left = anchorRect.left + (anchorRect.width - popperRect.width) / 2;
          }
          break;

        case 'bottom':
          top = anchorRect.bottom + offset;

          if (modifier === 'fill') {
            left = anchorRect.left;
            width = anchorRect.width;
          } else if (modifier === 'left' || modifier === 'start') {
            left = anchorRect.left;
          } else if (modifier === 'right' || modifier === 'end') {
            left = anchorRect.right - popperRect.width;
          } else {
            left = anchorRect.left + (anchorRect.width - popperRect.width) / 2;
          }
          break;

        case 'left':
          left = anchorRect.left - popperRect.width - offset;

          if (modifier === 'top' || modifier === 'start') {
            top = anchorRect.top;
          } else if (modifier === 'bottom' || modifier === 'end') {
            top = anchorRect.bottom - popperRect.height;
          } else {
            top = anchorRect.top + (anchorRect.height - popperRect.height) / 2;
          }
          break;

        case 'right':
          left = anchorRect.right + offset;

          if (modifier === 'top' || modifier === 'start') {
            top = anchorRect.top;
          } else if (modifier === 'bottom' || modifier === 'end') {
            top = anchorRect.bottom - popperRect.height;
          } else {
            top = anchorRect.top + (anchorRect.height - popperRect.height) / 2;
          }
          break;

        default:
          left = anchorRect.left + (anchorRect.width - popperRect.width) / 2;
          top = anchorRect.bottom + offset;
      }

      // Returning the viewport coordinates for verification or the final coordinates
      if (forViewportCheck) {
        return { left, top, width };
      }

      // For the final positioning, we take into account the strategy
      if (positionStrategy === 'absolute') {
        // Для absolute позиционирования нужно учитывать:
        // 1. Прокрутку страницы (scrollX/scrollY)
        // 2. Позицию относительно ближайшего positioned ancestor

        // Получаем offset родителя с позиционированием
        let offsetParent: Element | null = popperRef.current?.offsetParent || null;

        // Если нет offsetParent или это body, используем document.documentElement
        if (!offsetParent || offsetParent === document.body) {
          offsetParent = document.documentElement;
        }

        const offsetParentRect = offsetParent.getBoundingClientRect();

        // Вычисляем позицию относительно offsetParent
        // left/top уже относительно viewport, вычитаем позицию offsetParent
        let relativeLeft = left - offsetParentRect.left;
        let relativeTop = top - offsetParentRect.top;

        // Добавляем прокрутку offsetParent (если он скроллится)
        if (offsetParent !== document.documentElement && offsetParent !== document.body) {
          relativeLeft += (offsetParent as HTMLElement).scrollLeft || 0;
          relativeTop += (offsetParent as HTMLElement).scrollTop || 0;
        } else {
          // Для document.documentElement используем window.scroll
          relativeLeft += window.scrollX;
          relativeTop += window.scrollY;
        }

        return {
          left: relativeLeft,
          top: relativeTop,
          width,
        };
      }

      return { left, top, width };
    },
    [offset, positionStrategy],
  );

  const clampPopperToContainer = React.useCallback(
    (style: { left: number; top: number; width?: number }, popperRect: DOMRect) => {
      if (positionStrategy === 'absolute') {
        return style;
      }

      const viewportMinLeft = viewportMargin;
      const viewportMaxLeft = window.innerWidth - popperRect.width - viewportMargin;
      const viewportMinTop = viewportMargin;
      const viewportMaxTop = window.innerHeight - popperRect.height - viewportMargin;

      return {
        left: Math.max(viewportMinLeft, Math.min(style.left, viewportMaxLeft)),
        top: Math.max(viewportMinTop, Math.min(style.top, viewportMaxTop)),
        width: style.width,
      };
    },
    [positionStrategy, viewportMargin],
  );

  const checkIfViewportFits = React.useCallback(
    (style: { left: number; top: number; width?: number }, popperRect: DOMRect) => {
      const left = style.left;
      const top = style.top;
      const right = left + popperRect.width;
      const bottom = top + popperRect.height;

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      const isWithinHorizontal = left >= viewportMargin && right <= viewportWidth - viewportMargin;

      const isWithinVertical = top >= viewportMargin && bottom <= viewportHeight - viewportMargin;

      return isWithinHorizontal && isWithinVertical;
    },
    [viewportMargin],
  );

  const placementsOrder = React.useMemo(() => {
    const basePlacements: Record<string, readonly AnchorPos[]> = {
      top: ['top', 'top-left', 'top-right', 'top-start', 'top-end'],
      bottom: ['bottom', 'bottom-left', 'bottom-right', 'bottom-start', 'bottom-end'],
      left: ['left', 'left-top', 'left-bottom'],
      right: ['right', 'right-top', 'right-bottom'],
    };

    const allPlacements = [
      ...basePlacements.top,
      ...basePlacements.bottom,
      ...basePlacements.left,
      ...basePlacements.right,
    ] as AnchorPos[];

    const order: Record<string, AnchorPos[]> = {};

    allPlacements.forEach(placement => {
      const [direction] = placement.split('-') as [string];

      // Priority: same direction > opposite > the rest
      const opposite =
        direction === 'top'
          ? 'bottom'
          : direction === 'bottom'
            ? 'top'
            : direction === 'left'
              ? 'right'
              : 'left';

      order[placement] = [
        placement,
        ...basePlacements[direction].filter(p => p !== placement),
        ...(basePlacements[opposite] || []),
        ...(direction !== 'left' && direction !== 'right' ? basePlacements.left : []),
        ...(direction !== 'left' && direction !== 'right' ? basePlacements.right : []),
      ] as AnchorPos[];
    });
    // console.log(order);

    return order;
  }, []);

  // #region Get Preferred Placements
  const getPreferredPlacements = React.useCallback(
    (preferredPlacement: AnchorPos, anchorRect: DOMRect, popperRect: DOMRect) => {
      const tryPlacement = (placement: AnchorPos) => {
        const viewportStyle = getPositionStyle({
          place: placement,
          anchorRect,
          popperRect,
          forViewportCheck: true,
        });

        // Top/bottom poppers can shift horizontally without crossing their anchor.
        // Check the adjusted position so a viewport-edge anchor does not reject
        // both sides and fall back to a vertically clamped, overlapping menu.
        // Do not shift left/right placements along their main axis: they must flip.
        if (placement.startsWith('top') || placement.startsWith('bottom')) {
          viewportStyle.left = Math.max(
            viewportMargin,
            Math.min(viewportStyle.left, window.innerWidth - popperRect.width - viewportMargin),
          );
        }

        if (!checkIfViewportFits(viewportStyle, popperRect)) {
          return null;
        }

        const finalStyle = getPositionStyle({
          place: placement,
          anchorRect,
          popperRect,
          forViewportCheck: false,
        });

        return {
          found: true,
          placement,
          style: clampPopperToContainer(finalStyle, popperRect),
        };
      };

      const fallback = (placement: AnchorPos) => {
        const finalStyle = getPositionStyle({
          place: placement,
          anchorRect,
          popperRect,
          forViewportCheck: false,
        });

        return {
          found: false,
          placement,
          style: clampPopperToContainer(finalStyle, popperRect),
        };
      };

      const isAuto = preferredPlacement.startsWith('auto');
      const isFill = preferredPlacement.endsWith('fill');

      // -------------------------------------------------------
      // 1. EXPLICIT (top, bottom, left, right, top-left, ...)
      // -------------------------------------------------------
      if (!isAuto && !isFill) {
        if (!autoFlip) {
          return tryPlacement(preferredPlacement) ?? fallback(preferredPlacement);
        }

        // Формируем порядок без дубликатов
        const order = Array.from(
          new Set([
            preferredPlacement,
            ...(alternativePlacements?.filter(p => !p.startsWith('auto') && !p.endsWith('fill')) ??
              []),
            ...(placementsOrder[preferredPlacement] ?? []),
          ]),
        );

        for (const p of order) {
          const r = tryPlacement(p);
          if (r) return r;
        }

        return fallback(preferredPlacement);
      }

      // -------------------------------------------------------
      // 2. FILL (bottom-fill, top-fill)
      // -------------------------------------------------------
      if (isFill) {
        const [dir] = preferredPlacement.split('-');

        if (!autoFlip) {
          return tryPlacement(preferredPlacement) ?? fallback(preferredPlacement);
        }

        const opposite = dir === 'bottom' ? 'top-fill' : 'bottom-fill';

        // Формируем порядок: fill сначала, потом обычные позиции из альтернатив, потом дефолтные
        const order = Array.from(
          new Set([
            preferredPlacement,
            opposite,
            // Обычные позиции из alternativePlacements (не auto и не fill)
            ...(alternativePlacements?.filter(p => !p.startsWith('auto') && !p.endsWith('fill')) ??
              []),
            // Обычные позиции из дефолтного порядка (не fill)
            ...(placementsOrder[preferredPlacement]?.filter(p => !p.endsWith('fill')) ?? []),
          ]),
        );

        for (const p of order) {
          const r = tryPlacement(p as AnchorPos);
          if (r) return r;
        }

        return fallback(preferredPlacement);
      }

      // -------------------------------------------------------
      // 3. AUTO
      // -------------------------------------------------------
      if (isAuto) {
        // Если autoFlip выключен - просто используем дефолтное направление
        if (!autoFlip) {
          const [, dir = 'bottom'] = preferredPlacement.split('-');
          const defaultPlacement = dir as AnchorPos;

          return tryPlacement(defaultPlacement) ?? fallback(defaultPlacement);
        }

        const [, dir = 'bottom'] = preferredPlacement.split('-');

        const base = alternativePlacements?.length
          ? alternativePlacements
          : [
              'bottom',
              'bottom-start',
              'bottom-end',
              'bottom-left',
              'bottom-right',
              'top',
              'top-left',
              'top-right',
              'top-start',
              'top-end',
              'left',
              'left-top',
              'left-bottom',
              'right',
              'right-top',
              'right-bottom',
            ];

        const sorted = [...base].sort((a, b) => {
          const ad = a.split('-')[0];
          const bd = b.split('-')[0];

          if (ad === dir && bd !== dir) return -1;
          if (ad !== dir && bd === dir) return 1;

          return 0;
        });

        for (const p of sorted) {
          const r = tryPlacement(p as AnchorPos);
          if (r) return r;
        }

        return fallback(dir as AnchorPos);
      }

      // -------------------------------------------------------
      // 4. SUPER FALLBACK
      // -------------------------------------------------------
      return fallback('bottom' as AnchorPos);
    },
    [
      autoFlip,
      getPositionStyle,
      checkIfViewportFits,
      clampPopperToContainer,
      placementsOrder,
      alternativePlacements,
      viewportMargin,
    ],
  );

  // #region Calculate Position
  const calculatePosition = React.useCallback(() => {
    if (!anchorElement?.isConnected || !popperRef.current) {
      return;
    }
    const anchorRect = anchorElement.getBoundingClientRect();
    const popperRect = popperRef.current.getBoundingClientRect();

    const { style, placement } = getPreferredPlacements(anchorPos, anchorRect, popperRect);

    setActualPlacement(placement);
    setStyle(style);
  }, [anchorElement, anchorPos, getPreferredPlacements]);

  const frameRef = React.useRef<number | null>(null);

  const scheduleUpdate = React.useCallback(() => {
    if (frameRef.current !== null) {
      return;
    }

    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = null;
      calculatePosition();
    });
  }, [calculatePosition]);

  // Cancel the pending frame on unmount
  React.useEffect(
    () => () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    },
    [],
  );

  /**
   * Close popper logic
   */
  React.useEffect(() => {
    if (!isOpen) {
      setIsVisible(false);
      setStyle(null);
    }
  }, [isOpen]);

  /**
   * Open popper logic.
   * Runs after every render because the popper node can appear later than `isOpen`
   * becomes true (e.g. the portal is rendered only after the client mount)
   */
  useIsomorphicLayoutEffect(() => {
    if (isOpen && !isVisible && anchorElement && popperRef.current) {
      calculatePosition();
      setIsVisible(true);
    }
  });

  /**
   * Recalculate position when the positioning params are changed
   */
  React.useEffect(() => {
    if (isOpen && isVisible) {
      calculatePosition();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculatePosition]);

  /**
   * The anchor element changes
   */
  React.useEffect(() => {
    if (!isOpen || !anchorElement) {
      return;
    }

    const observer = new MutationObserver(scheduleUpdate);

    observer.observe(anchorElement, {
      attributes: true,
      childList: true,
      subtree: true,
    });

    // eslint-disable-next-line consistent-return
    return () => {
      observer.disconnect();
    };
  }, [isOpen, anchorElement, scheduleUpdate]);

  /**
   * The size of the anchor or popper changes
   */
  React.useEffect(() => {
    if (!isOpen || !isVisible || typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(scheduleUpdate);

    if (anchorElement) {
      observer.observe(anchorElement);
    }

    if (popperRef.current) {
      observer.observe(popperRef.current);
    }

    // eslint-disable-next-line consistent-return
    return () => {
      observer.disconnect();
    };
  }, [isOpen, isVisible, anchorElement, scheduleUpdate]);

  /**
   * On scroll of any ancestor (captured on window) - recalculate position
   */
  React.useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleScroll = (event: Event) => {
      // Scrolling inside the popper does not move it
      if (event.target instanceof Node && popperRef.current?.contains(event.target)) {
        return;
      }

      scheduleUpdate();
    };

    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });

    // eslint-disable-next-line consistent-return
    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, [isOpen, scheduleUpdate]);

  /**
   * On window resize - recalculate position
   */
  React.useEffect(() => {
    if (!isOpen) {
      return;
    }

    window.addEventListener('resize', scheduleUpdate);

    // eslint-disable-next-line consistent-return
    return () => {
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [scheduleUpdate, isOpen]);

  return {
    actualPlacement,
    style,
    popperRef,
    isVisible,
    scrollableAncestor,
    calculatePosition,
    setActualPlacement,
    setStyle,
    setIsVisible,
  };
};

export default usePopper;
