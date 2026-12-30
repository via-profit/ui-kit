import React from 'react';

export interface UseDragToScrollOptions<T extends HTMLElement> {
  readonly ref: React.RefObject<T | null>;
  readonly enabled?: boolean;
  readonly threshold?: number;
  readonly axis?: 'horizontal' | 'vertical';
}

/** Adds mouse dragging to a native scroll container. Touch scrolling stays native. */
const useDragToScroll = <T extends HTMLElement>({
  ref,
  enabled = true,
  threshold = 6,
  axis = 'horizontal',
}: UseDragToScrollOptions<T>) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const cleanup = React.useRef<(() => void) | null>(null);
  const suppressClick = React.useRef(false);
  const clickTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => {
    if (!enabled) {
      cleanup.current?.();
      setIsDragging(false);
    }

    return () => {
      cleanup.current?.();
      clearTimeout(clickTimer.current);
      suppressClick.current = false;
    };
  }, [enabled, axis, ref]);

  const onPointerDown: React.PointerEventHandler<T> = event => {
    if (!enabled || event.defaultPrevented || event.pointerType !== 'mouse' || event.button !== 0) {
      return;
    }
    const element = ref.current;
    const horizontal = axis === 'horizontal';
    if (
      !element ||
      (horizontal
        ? element.scrollWidth <= element.clientWidth + 1
        : element.scrollHeight <= element.clientHeight + 1)
    ) {
      return;
    }
    cleanup.current?.();
    clearTimeout(clickTimer.current);
    suppressClick.current = false;
    const pointerId = event.pointerId;
    const start = horizontal ? event.clientX : event.clientY;
    const initialScroll = horizontal ? element.scrollLeft : element.scrollTop;
    const document = element.ownerDocument;
    let dragging = false;
    const previousUserSelect = element.style.userSelect;

    const finish = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', end);
      document.removeEventListener('pointercancel', end);
      element.removeEventListener('lostpointercapture', end);
      document.defaultView?.removeEventListener('blur', finish);
      cleanup.current = null;
      element.style.userSelect = previousUserSelect;
      if (element.hasPointerCapture?.(pointerId)) {
        element.releasePointerCapture(pointerId);
      }
      if (dragging) {
        setIsDragging(false);
        // The click produced by pointerup arrives before this timer.
        clickTimer.current = setTimeout(() => {
          suppressClick.current = false;
        }, 0);
      }
    };
    const end = (nativeEvent: PointerEvent) => {
      if (nativeEvent.pointerId === pointerId) finish();
    };
    const move = (nativeEvent: PointerEvent) => {
      if (nativeEvent.pointerId !== pointerId) return;
      if ((nativeEvent.buttons & 1) === 0) {
        finish();

        return;
      }
      const delta = (horizontal ? nativeEvent.clientX : nativeEvent.clientY) - start;
      if (!dragging && Math.abs(delta) < threshold) return;
      if (!dragging) {
        dragging = true;
        suppressClick.current = true;
        element.style.userSelect = 'none';
        document.getSelection()?.removeAllRanges();
        setIsDragging(true);
        try {
          element.setPointerCapture(pointerId);
        } catch {
          // Document listeners also handle dragging without pointer capture.
        }
      }
      nativeEvent.preventDefault();
      element.scrollTo({
        ...(horizontal ? { left: initialScroll - delta } : { top: initialScroll - delta }),
        behavior: 'instant',
      });
    };
    cleanup.current = finish;
    document.addEventListener('pointermove', move, { passive: false });
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    element.addEventListener('lostpointercapture', end);
    document.defaultView?.addEventListener('blur', finish);
  };

  const onClickCapture: React.MouseEventHandler<T> = event => {
    if (suppressClick.current && event.detail !== 0) {
      suppressClick.current = false;
      event.preventDefault();
      event.stopPropagation();
    }
  };
  const onDragStart: React.DragEventHandler<T> = event => {
    if (cleanup.current) event.preventDefault();
  };

  return { isDragging, handlers: { onPointerDown, onClickCapture, onDragStart } };
};

export default useDragToScroll;
