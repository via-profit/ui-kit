import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import usePopper, { findScrollableAncestor } from './usePopper';
import type { AnchorPos, UsePopperProps } from './usePopper';

// jsdom has no layout: the rects are mocked explicitly
const rect = (r: Record<string, number>) => ({ ...r }) as unknown as DOMRect;

let anchor: HTMLElement;
let popper: HTMLDivElement;
let anchorRect: DOMRect;
let popperRect: DOMRect;

const setUp = (props: Partial<UsePopperProps> = {}) => {
  const initialProps: Partial<UsePopperProps> = { anchorElement: anchor, isOpen: true, ...props };
  const { result, rerender } = renderHook(
    (nextProps: Partial<UsePopperProps>) =>
      usePopper({ anchorElement: anchor, isOpen: true, ...nextProps } as UsePopperProps),
    { initialProps },
  );

  // The popper node appears later than the hook mounts: assign the ref, then re-render
  act(() => {
    result.current.popperRef.current = popper;
  });
  rerender(initialProps);

  return { result, rerender };
};

beforeEach(() => {
  anchor = document.createElement('div');
  popper = document.createElement('div');
  document.body.append(anchor, popper);
  // 40x20 anchor at (100, 100), 100x50 popper, the jsdom viewport is 1024x768
  anchorRect = rect({ top: 100, bottom: 120, left: 100, right: 140, width: 40, height: 20 });
  popperRect = rect({ top: 0, bottom: 50, left: 0, right: 100, width: 100, height: 50 });
  anchor.getBoundingClientRect = () => anchorRect;
  popper.getBoundingClientRect = () => popperRect;
});

afterEach(() => {
  anchor.remove();
  popper.remove();
});

describe('usePopper', () => {
  describe('the placements', () => {
    it.each<[AnchorPos, Record<string, unknown>]>([
      // The popper is centered along the anchor side
      ['bottom', { left: 70, top: 120 }],
      ['top', { left: 70, top: 50 }],
      // The left placements at this position overflow and get clamped to the viewport margin
      ['left', { left: 10, top: 85 }],
      ['right', { left: 140, top: 85 }],
      // The modifiers align to the edges of the anchor
      ['bottom-start', { left: 100, top: 120 }],
      ['bottom-end', { left: 40, top: 120 }],
      ['top-start', { left: 100, top: 50 }],
      ['top-end', { left: 40, top: 50 }],
      ['left-top', { left: 10, top: 100 }],
      ['left-bottom', { left: 10, top: 70 }],
      ['right-top', { left: 140, top: 100 }],
      ['right-bottom', { left: 140, top: 70 }],
      // The fill placements stretch to the anchor width
      ['bottom-fill', { left: 100, top: 120, width: 40 }],
      ['top-fill', { left: 100, top: 50, width: 40 }],
    ])('places the popper at «%s»', (anchorPos, expected) => {
      const { result } = setUp({ anchorPos });

      expect(result.current.actualPlacement).toBe(anchorPos);
      expect(result.current.style).toMatchObject(expected);
    });

    it('respects the offset', () => {
      const { result } = setUp({ anchorPos: 'bottom', offset: 5 });

      expect(result.current.style?.top).toBe(125);
    });

    it('treats the auto placements as their base direction without autoFlip', () => {
      expect(setUp({ anchorPos: 'auto' }).result.current.actualPlacement).toBe('bottom');
      expect(setUp({ anchorPos: 'auto-top' }).result.current.actualPlacement).toBe('top');
    });
  });

  describe('autoFlip', () => {
    it('flips to the opposite side when the preferred one does not fit', () => {
      // The anchor is near the bottom edge: 120 + 50 + margin does not fit into 768
      anchorRect = rect({ top: 700, bottom: 720, left: 100, right: 140, width: 40, height: 20 });

      const { result } = setUp({ anchorPos: 'bottom', autoFlip: true });

      expect(result.current.actualPlacement).toBe('top');
      expect(result.current.style).toMatchObject({ left: 70, top: 650 });
    });

    it.each([
      { edge: 'left', left: 16, expectedLeft: 30 },
      { edge: 'right', left: 810, expectedLeft: 794 },
    ])(
      'flips bottom-fill above the anchor near the $edge viewport edge',
      ({ left, expectedLeft }) => {
        anchorRect = rect({
          top: 700,
          bottom: 732,
          left,
          right: left + 200,
          width: 200,
          height: 32,
        });
        popperRect = rect({ top: 0, bottom: 210, left: 0, right: 200, width: 200, height: 210 });

        const { result } = setUp({
          anchorPos: 'bottom-fill',
          autoFlip: true,
          viewportMargin: 30,
          offset: 4,
        });

        expect(result.current.actualPlacement).toBe('top-fill');
        expect(result.current.style).toMatchObject({ left: expectedLeft, top: 486, width: 200 });
        expect(Number(result.current.style?.top) + popperRect.height).toBeLessThan(anchorRect.top);
      },
    );

    it.each([
      { edge: 'left', left: 16, expectedLeft: 30 },
      { edge: 'right', left: 810, expectedLeft: 794 },
    ])('flips top-fill below the anchor near the $edge viewport edge', ({ left, expectedLeft }) => {
      anchorRect = rect({ top: 16, bottom: 48, left, right: left + 200, width: 200, height: 32 });
      popperRect = rect({ top: 0, bottom: 210, left: 0, right: 200, width: 200, height: 210 });

      const { result } = setUp({
        anchorPos: 'top-fill',
        autoFlip: true,
        viewportMargin: 30,
        offset: 4,
      });

      expect(result.current.actualPlacement).toBe('bottom-fill');
      expect(result.current.style).toMatchObject({ left: expectedLeft, top: 52, width: 200 });
      expect(Number(result.current.style?.top)).toBeGreaterThan(anchorRect.bottom);
    });

    it.each([
      { edge: 'left', left: 16, expectedLeft: 30 },
      { edge: 'right', left: 810, expectedLeft: 794 },
    ])(
      'keeps a fitting preferred side after horizontal adjustment at the $edge edge',
      ({ left, expectedLeft }) => {
        anchorRect = rect({
          top: 200,
          bottom: 232,
          left,
          right: left + 200,
          width: 200,
          height: 32,
        });
        popperRect = rect({ top: 0, bottom: 210, left: 0, right: 200, width: 200, height: 210 });

        const { result } = setUp({ anchorPos: 'bottom-fill', autoFlip: true, viewportMargin: 30 });

        expect(result.current.actualPlacement).toBe('bottom-fill');
        expect(result.current.style).toMatchObject({ left: expectedLeft, top: 232, width: 200 });
      },
    );

    it('flips left to right near the left edge', () => {
      anchorRect = rect({ top: 100, bottom: 120, left: 5, right: 45, width: 40, height: 20 });

      const { result } = setUp({ anchorPos: 'left', autoFlip: true });

      expect(result.current.actualPlacement).toBe('right');
      expect(result.current.style?.left).toBe(45);
    });

    it('tries the alternative placements before the default flip order', () => {
      // Near the bottom edge: «bottom» does not fit, the default order would flip to «top»
      anchorRect = rect({ top: 700, bottom: 720, left: 100, right: 140, width: 40, height: 20 });

      const { result } = setUp({
        anchorPos: 'bottom',
        autoFlip: true,
        alternativePlacements: ['right'],
      });

      // The alternative wins before the default placements are tried
      expect(result.current.actualPlacement).toBe('right');
      // «right» centers along the anchor side: 700 + (20 - 50) / 2
      expect(result.current.style).toMatchObject({ left: 140, top: 685 });
    });

    it('clamps the overflowing popper into the viewport instead of flipping without autoFlip', () => {
      anchorRect = rect({ top: 730, bottom: 750, left: 100, right: 140, width: 40, height: 20 });

      const { result } = setUp({ anchorPos: 'bottom' });

      expect(result.current.actualPlacement).toBe('bottom');
      // 768 - 50 (popper) - 10 (margin)
      expect(result.current.style?.top).toBe(708);
    });

    it('respects the viewport margin when clamping', () => {
      anchorRect = rect({ top: 100, bottom: 120, left: 1000, right: 1040, width: 40, height: 20 });

      expect(setUp({ anchorPos: 'right' }).result.current.style?.left).toBe(914);
      expect(setUp({ anchorPos: 'right', viewportMargin: 20 }).result.current.style?.left).toBe(
        904,
      );
    });
  });

  describe('the open-close lifecycle', () => {
    it('computes the style when open and drops it when closed', () => {
      const { result, rerender } = setUp({ isOpen: false, anchorPos: 'bottom' });

      expect(result.current.isVisible).toBe(false);
      expect(result.current.style).toBeNull();

      rerender({ isOpen: true, anchorPos: 'bottom' });
      expect(result.current.isVisible).toBe(true);
      expect(result.current.style).not.toBeNull();

      rerender({ isOpen: false, anchorPos: 'bottom' });
      expect(result.current.isVisible).toBe(false);
      expect(result.current.style).toBeNull();
    });

    it('recalculates the position on demand', () => {
      const { result } = setUp({ anchorPos: 'bottom' });

      expect(result.current.style?.top).toBe(120);

      anchorRect = rect({ top: 200, bottom: 220, left: 100, right: 140, width: 40, height: 20 });
      act(() => {
        result.current.calculatePosition();
      });

      expect(result.current.style?.top).toBe(220);
    });
  });
});

describe('findScrollableAncestor', () => {
  it('returns null for nothing', () => {
    expect(findScrollableAncestor(null)).toBeNull();
  });

  it('returns the window when no ancestor scrolls', () => {
    const parent = document.createElement('div');
    const element = document.createElement('div');
    parent.appendChild(element);
    document.body.appendChild(parent);

    expect(findScrollableAncestor(element)).toBe(window);

    parent.remove();
  });

  it('finds the closest scrollable ancestor', () => {
    const grandParent = document.createElement('div');
    const parent = document.createElement('div');
    const element = document.createElement('div');
    grandParent.appendChild(parent);
    parent.appendChild(element);
    document.body.appendChild(grandParent);

    // jsdom reports zero sizes: emulate the overflowing content
    Object.defineProperty(grandParent, 'scrollHeight', { value: 500 });
    Object.defineProperty(grandParent, 'clientHeight', { value: 200 });
    grandParent.style.overflow = 'scroll';

    expect(findScrollableAncestor(element)).toBe(grandParent);

    grandParent.remove();
  });

  it('skips overflow: hidden unless it is asked for', () => {
    const parent = document.createElement('div');
    const element = document.createElement('div');
    parent.appendChild(element);
    document.body.appendChild(parent);

    Object.defineProperty(parent, 'scrollHeight', { value: 500 });
    Object.defineProperty(parent, 'clientHeight', { value: 200 });
    parent.style.overflow = 'hidden';

    expect(findScrollableAncestor(element)).toBe(window);
    expect(findScrollableAncestor(element, true)).toBe(parent);

    parent.remove();
  });
});
