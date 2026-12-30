import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useDragToScroll from './useDragToScroll';

// jsdom does not implement PointerEvent or scrolling geometry.
class TestPointerEvent extends MouseEvent {
  pointerId: number;
  pointerType: string;
  constructor(type: string, init: PointerEventInit) {
    super(type, init);
    this.pointerId = init.pointerId ?? 1;
    this.pointerType = init.pointerType ?? 'mouse';
  }
}
const click = vi.fn();
const scrollTo = vi.fn();
const Example = ({
  enabled = true,
  axis = 'horizontal',
}: {
  enabled?: boolean;
  axis?: 'horizontal' | 'vertical';
}) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const drag = useDragToScroll({ ref, enabled, axis });

  return (
    <div ref={ref} data-testid="list" data-dragging={drag.isDragging} {...drag.handlers}>
      <button type="button" onClick={click}>
        Tab
      </button>
    </div>
  );
};
const pointer = (clientX: number, extra = {}) => ({
  pointerId: 1,
  pointerType: 'mouse',
  button: 0,
  buttons: 1,
  clientX,
  ...extra,
});
beforeEach(() => {
  vi.stubGlobal('PointerEvent', TestPointerEvent);
  scrollTo.mockReset();
  click.mockReset();
});
afterEach(() => vi.unstubAllGlobals());
const setup = (enabled = true, axis: 'horizontal' | 'vertical' = 'horizontal') => {
  const result = render(<Example enabled={enabled} axis={axis} />);
  const list = screen.getByTestId('list');
  Object.defineProperties(list, {
    clientWidth: { configurable: true, value: 300 },
    scrollWidth: { configurable: true, value: 900 },
    clientHeight: { configurable: true, value: 100 },
    scrollHeight: { configurable: true, value: 500 },
    scrollTo: { value: scrollTo },
    setPointerCapture: { value: vi.fn() },
  });

  return { ...result, list, tab: screen.getByRole('button') };
};

describe('useDragToScroll', () => {
  it('preserves clicks below the movement threshold', () => {
    const { tab } = setup();
    fireEvent.pointerDown(tab, pointer(100));
    fireEvent.pointerMove(document, pointer(97));
    fireEvent.pointerUp(document, pointer(97));
    fireEvent.click(tab, { detail: 1 });
    expect(click).toHaveBeenCalledOnce();
    expect(scrollTo).not.toHaveBeenCalled();
  });
  it('drags outside the element, suppresses the release click, then accepts the next click', () => {
    const { list, tab } = setup();
    fireEvent.pointerDown(tab, pointer(100));
    fireEvent.pointerMove(document, pointer(50));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 50, behavior: 'instant' });
    expect(list.dataset.dragging).toBe('true');
    fireEvent.pointerUp(document, pointer(50));
    fireEvent.click(tab, { detail: 1 });
    expect(click).not.toHaveBeenCalled();
    expect(list.dataset.dragging).toBe('false');
    fireEvent.pointerDown(tab, pointer(70));
    fireEvent.pointerUp(document, pointer(70));
    fireEvent.click(tab, { detail: 1 });
    expect(click).toHaveBeenCalledOnce();
  });
  it.each(['touch', 'pen'])('leaves %s gestures native', pointerType => {
    const { tab } = setup();
    fireEvent.pointerDown(tab, pointer(100, { pointerType }));
    fireEvent.pointerMove(document, pointer(0, { pointerType }));
    expect(scrollTo).not.toHaveBeenCalled();
  });
  it('ignores disabled dragging, secondary buttons and non-overflowing containers', () => {
    const { tab, list, rerender } = setup(false);
    fireEvent.pointerDown(tab, pointer(100));
    fireEvent.pointerMove(document, pointer(0));
    rerender(<Example />);
    fireEvent.pointerDown(tab, pointer(100, { button: 2 }));
    fireEvent.pointerMove(document, pointer(0));
    Object.defineProperty(list, 'scrollWidth', { value: 300 });
    fireEvent.pointerDown(tab, pointer(100));
    fireEvent.pointerMove(document, pointer(0));
    expect(scrollTo).not.toHaveBeenCalled();
  });
  it('supports vertical containers and cleans up on cancellation and unmount', () => {
    const { list, tab, unmount } = setup(true, 'vertical');
    fireEvent.pointerDown(tab, pointer(0, { clientY: 100 }));
    fireEvent.pointerMove(document, pointer(0, { clientY: 40 }));
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 60, behavior: 'instant' });
    fireEvent.pointerCancel(document, pointer(0));
    expect(list.style.userSelect).toBe('');
    scrollTo.mockClear();
    fireEvent.pointerMove(document, pointer(0, { clientY: 20 }));
    expect(scrollTo).not.toHaveBeenCalled();
    unmount();
  });
});
