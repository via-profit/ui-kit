import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Tabs, { Tab, TabList } from './index';

let resize: () => void;
const scrollBy = vi.fn();
const rectangle = (left: number, width: number) => ({
  left,
  right: left + width,
  width,
  top: 0,
  bottom: 40,
  height: 40,
  x: left,
  y: 0,
  toJSON: () => ({}),
});
const Example = ({ value = '2', ...props }: React.ComponentProps<typeof Tabs>) => (
  <Tabs value={value} onChange={() => undefined} {...props}>
    <TabList aria-label="Reports">
      {Array.from({ length: 8 }, (_, index) => (
        <Tab key={index} value={String(index)}>
          Month {index}
        </Tab>
      ))}
    </TabList>
  </Tabs>
);

beforeEach(() => {
  scrollBy.mockReset();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {
        /* Geometry is supplied by the test. */
      }
      disconnect() {
        /* No native observer in jsdom. */
      }
    },
  );
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false })),
  );
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.getAttribute('role') === 'tablist' && this.parentElement?.querySelector('svg')
      ? 236
      : 300;
  });
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.getAttribute('role') === 'tab'
      ? rectangle(Number(this.dataset.tabValue) * 100, 100)
      : rectangle(0, this.clientWidth);
  });
  Object.defineProperty(HTMLElement.prototype, 'scrollBy', { configurable: true, value: scrollBy });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (HTMLElement.prototype as { scrollBy?: unknown }).scrollBy;
});

describe('Tabs scrolling', () => {
  it('reveals the selected tab using the final viewport after auto buttons appear', () => {
    render(<Example />);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 112, behavior: 'instant' });
  });
  it('preserves manual position through rerenders and resize notifications', () => {
    const { rerender } = render(<Example />);
    scrollBy.mockClear();
    const list = screen.getByRole('tablist');
    list.scrollLeft = 300;
    fireEvent.scroll(list);
    rerender(<Example />);
    act(() => resize());
    expect(scrollBy).not.toHaveBeenCalled();
    expect(list.scrollLeft).toBe(300);
  });
  it('reveals externally selected tabs with smooth scrolling', () => {
    const { rerender } = render(<Example />);
    scrollBy.mockClear();
    rerender(<Example value="4" />);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 312, behavior: 'smooth' });
  });
  it('supports hidden buttons and reduced motion', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true })),
    );
    const { rerender } = render(<Example scrollButtons={false} />);
    scrollBy.mockClear();
    rerender(<Example value="4" scrollButtons={false} />);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 248, behavior: 'instant' });
  });
  it('reveals focused tabs without selecting in manual activation mode', () => {
    render(<Example activation="manual" />);
    scrollBy.mockClear();
    const tab = screen.getByRole('tab', { name: 'Month 2' });
    tab.focus();
    fireEvent.keyDown(tab, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Month 3' }));
    expect(tab.getAttribute('aria-selected')).toBe('true');
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 212, behavior: 'smooth' });
  });
  it.each([{ scrollable: false }, { orientation: 'vertical' as const }])(
    'does not auto scroll with %o',
    props => {
      const { rerender } = render(<Example {...props} />);
      rerender(<Example value="5" {...props} />);
      expect(scrollBy).not.toHaveBeenCalled();
    },
  );
});
