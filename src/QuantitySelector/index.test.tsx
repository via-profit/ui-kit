import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import QuantitySelector from './index';
import QuantitySelectorValue, { QuantitySelectorValueProps } from './QuantitySelectorValue';

const getParts = (group: HTMLElement) =>
  Array.from(group.querySelectorAll('[data-quantity-selector-part]')).map(element =>
    element.getAttribute('data-quantity-selector-part'),
  );

const CustomValue = React.forwardRef<HTMLSpanElement, QuantitySelectorValueProps>((props, ref) => (
  <QuantitySelectorValue {...props} data-custom="value" ref={ref} />
));
CustomValue.displayName = 'CustomValue';

const mockMatchMedia = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockReturnValue({
      matches,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
};

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  delete (window as { matchMedia?: unknown }).matchMedia;
});

describe('QuantitySelector', () => {
  it('renders the group, the value and the buttons in the fixed DOM order', () => {
    render(
      <QuantitySelector
        defaultValue={2}
        min={0}
        max={5}
        aria-label="Amount"
        increaseButtonLabel="Add"
        decreaseButtonLabel="Remove"
      />,
    );

    const group = screen.getByRole('group', { name: 'Amount' });
    const value = screen.getByRole('spinbutton', { name: 'Amount' });

    expect(group.getAttribute('role')).toBe('group');
    expect(value.textContent).toBe('2');
    expect(value.getAttribute('aria-valuenow')).toBe('2');
    expect(value.getAttribute('aria-valuemin')).toBe('0');
    expect(value.getAttribute('aria-valuemax')).toBe('5');
    expect(value.getAttribute('aria-valuetext')).toBe('2');
    expect(value.getAttribute('tabindex')).toBe('0');
    expect(getParts(group)).toEqual(['decrease', 'value', 'increase']);
    expect(screen.getByRole('button', { name: 'Remove' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add' })).toBeTruthy();
  });

  it('uses the labels of the UiMessagesProvider by default', () => {
    render(<QuantitySelector defaultValue={1} />);

    expect(screen.getByRole('group', { name: 'Quantity' })).toBeTruthy();
    expect(screen.getByRole('spinbutton', { name: 'Quantity' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Increase' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Decrease' })).toBeTruthy();
  });

  it('changes the value by the buttons and clamps it to the bounds', () => {
    const onChange = vi.fn();
    const onChangeCommit = vi.fn();

    render(
      <QuantitySelector
        defaultValue={0}
        min={0}
        max={2}
        onChange={onChange}
        onChangeCommit={onChangeCommit}
      />,
    );

    const increase = screen.getByRole('button', { name: 'Increase' });
    const decrease = screen.getByRole('button', { name: 'Decrease' });
    const value = screen.getByRole('spinbutton');

    expect(decrease.hasAttribute('disabled')).toBe(true);
    expect(increase.hasAttribute('disabled')).toBe(false);

    fireEvent.click(increase);

    expect(value.textContent).toBe('1');
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(onChangeCommit).toHaveBeenLastCalledWith(1);

    fireEvent.click(increase);

    expect(value.textContent).toBe('2');
    expect(increase.hasAttribute('disabled')).toBe(true);
    expect(decrease.hasAttribute('disabled')).toBe(false);

    fireEvent.click(increase);

    expect(value.textContent).toBe('2');
    expect(onChange).toHaveBeenCalledTimes(2);

    fireEvent.click(decrease);

    expect(value.textContent).toBe('1');
  });

  it('uses the step and the arithmetic change without snapping by default', () => {
    render(<QuantitySelector defaultValue={5} min={0} max={100} step={3} />);

    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));

    expect(screen.getByRole('spinbutton').textContent).toBe('11');
  });

  it('opens the input on a click, focuses it and applies the value on Enter', () => {
    render(<QuantitySelector defaultValue={5} min={0} max={100} />);

    fireEvent.click(screen.getByRole('spinbutton'));

    const input = screen.getByRole('textbox');

    expect(document.activeElement).toBe(input);
    expect((input as HTMLInputElement).value).toBe('5');
    expect(input.getAttribute('inputmode')).toBe('numeric');
    expect(input.getAttribute('enterkeyhint')).toBe('done');

    fireEvent.change(input, { target: { value: '42' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    const value = screen.getByRole('spinbutton');

    expect(value.textContent).toBe('42');
    expect(document.activeElement).toBe(value);
  });

  it('keeps the width of the value when the edit input replaces it', () => {
    render(<QuantitySelector defaultValue={5} />);

    const value = screen.getByRole('spinbutton');

    vi.spyOn(value, 'getBoundingClientRect').mockReturnValue({
      width: 72,
    } as DOMRect);

    fireEvent.click(value);

    const input = screen.getByRole('textbox') as HTMLInputElement;

    expect(input.style.width).toBe('72px');
    expect(input.style.minWidth).toBe('72px');
  });

  it('cancels the input on Escape and keeps the previous value', () => {
    render(<QuantitySelector defaultValue={5} />);

    fireEvent.click(screen.getByRole('spinbutton'));

    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '99' } });
    fireEvent.keyDown(input, { key: 'Escape' });

    expect(screen.getByRole('spinbutton').textContent).toBe('5');
    expect(document.activeElement).toBe(screen.getByRole('spinbutton'));
  });

  it('applies the value on blur and clamps it', () => {
    const onChangeCommit = vi.fn();

    render(<QuantitySelector defaultValue={5} min={0} max={10} onChangeCommit={onChangeCommit} />);

    fireEvent.click(screen.getByRole('spinbutton'));

    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '50' } });
    fireEvent.blur(input);

    expect(screen.getByRole('spinbutton').textContent).toBe('10');
    expect(onChangeCommit).toHaveBeenCalledWith(10);
  });

  it('ignores invalid characters, parses the leading zeros and restores the last valid value', () => {
    render(<QuantitySelector defaultValue={5} min={0} max={100} />);

    fireEvent.click(screen.getByRole('spinbutton'));

    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: 'abc' } });

    expect((input as HTMLInputElement).value).toBe('5');

    fireEvent.change(input, { target: { value: '1e5' } });

    expect((input as HTMLInputElement).value).toBe('5');

    fireEvent.change(input, { target: { value: '007' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(screen.getByRole('spinbutton').textContent).toBe('7');

    fireEvent.click(screen.getByRole('spinbutton'));

    const nextInput = screen.getByRole('textbox');

    fireEvent.change(nextInput, { target: { value: '' } });
    fireEvent.keyDown(nextInput, { key: 'Enter' });

    expect(screen.getByRole('spinbutton').textContent).toBe('7');
  });

  it('allows the minus sign only when min is below zero', () => {
    const { unmount } = render(<QuantitySelector defaultValue={-2} min={-5} max={5} />);

    fireEvent.click(screen.getByRole('spinbutton'));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '-4' } });
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });

    expect(screen.getByRole('spinbutton').textContent).toBe('-4');

    unmount();
    render(<QuantitySelector defaultValue={2} min={0} max={5} />);

    fireEvent.click(screen.getByRole('spinbutton'));

    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '-4' } });

    expect((input as HTMLInputElement).value).toBe('2');
  });

  it('snaps the input value on commit when snapOnStep is set', () => {
    render(<QuantitySelector defaultValue={0} min={0} max={10} step={3} snapOnStep />);

    fireEvent.click(screen.getByRole('spinbutton'));

    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '4' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(screen.getByRole('spinbutton').textContent).toBe('3');
  });

  it('works as controlled and calls onChange without changing its own state', () => {
    const onChange = vi.fn();

    const { rerender } = render(
      <QuantitySelector value={1} min={0} max={10} onChange={onChange} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));

    expect(onChange).toHaveBeenCalledWith(2);
    expect(screen.getByRole('spinbutton').textContent).toBe('1');

    rerender(<QuantitySelector value={2} min={0} max={10} onChange={onChange} />);

    expect(screen.getByRole('spinbutton').textContent).toBe('2');
  });

  it('corrects the controlled value by the bounds and the snap and reports it', () => {
    const onChange = vi.fn();

    render(<QuantitySelector value={4} min={0} max={10} step={3} snapOnStep onChange={onChange} />);

    expect(screen.getByRole('spinbutton').textContent).toBe('3');
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it('uses the keyboard shortcuts and commits every change', () => {
    const onChange = vi.fn();
    const onChangeCommit = vi.fn();

    render(
      <QuantitySelector
        defaultValue={5}
        min={0}
        max={100}
        step={2}
        largeStep={20}
        smallStep={1}
        onChange={onChange}
        onChangeCommit={onChangeCommit}
      />,
    );

    const value = screen.getByRole('spinbutton');

    fireEvent.keyDown(value, { key: 'ArrowUp' });
    expect(value.textContent).toBe('7');

    fireEvent.keyDown(value, { key: 'ArrowUp', shiftKey: true });
    expect(value.textContent).toBe('27');

    fireEvent.keyDown(value, { key: 'ArrowUp', altKey: true });
    expect(value.textContent).toBe('28');

    fireEvent.keyDown(value, { key: 'PageDown' });
    expect(value.textContent).toBe('8');

    fireEvent.keyDown(value, { key: 'Home' });
    expect(value.textContent).toBe('0');

    fireEvent.keyDown(value, { key: 'End' });
    expect(value.textContent).toBe('100');

    fireEvent.keyDown(value, { key: 'ArrowDown' });
    expect(value.textContent).toBe('98');
    expect(onChangeCommit).toHaveBeenLastCalledWith(98);
  });

  it('enters the input mode from Enter and Space on the value', () => {
    render(<QuantitySelector defaultValue={5} />);

    fireEvent.keyDown(screen.getByRole('spinbutton'), { key: 'Enter' });
    expect(document.activeElement).toBe(screen.getByRole('textbox'));
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' });

    fireEvent.keyDown(screen.getByRole('spinbutton'), { key: ' ' });
    expect(document.activeElement).toBe(screen.getByRole('textbox'));
  });

  it('changes the value by the wheel only when focused and enabled', () => {
    const onChangeCommit = vi.fn();
    const { unmount } = render(
      <QuantitySelector
        defaultValue={5}
        min={0}
        max={10}
        step={2}
        changeOnWheel
        onChangeCommit={onChangeCommit}
      />,
    );

    const value = screen.getByRole('spinbutton');

    fireEvent.wheel(value, { deltaY: -100 });
    expect(value.textContent).toBe('5');

    value.focus();
    fireEvent.wheel(value, { deltaY: -100 });

    expect(value.textContent).toBe('7');
    expect(onChangeCommit).toHaveBeenCalledWith(7);

    unmount();
    render(<QuantitySelector defaultValue={5} min={0} max={10} step={2} />);

    const nextValue = screen.getByRole('spinbutton');

    nextValue.focus();
    fireEvent.wheel(nextValue, { deltaY: -100 });

    expect(nextValue.textContent).toBe('5');
  });

  it('keeps the DOM order for every layout and in RTL', () => {
    const layouts = ['center', 'value-left', 'value-right'] as const;

    layouts.forEach(layout => {
      const { unmount } = render(
        <div dir="rtl">
          <QuantitySelector defaultValue={5} layout={layout} />
        </div>,
      );
      const group = screen.getByRole('group');

      expect(group.getAttribute('data-layout')).toBe(layout);
      expect(getParts(group)).toEqual(['decrease', 'value', 'increase']);
      unmount();
    });
  });

  it('formats the displayed value and aria-valuetext', () => {
    render(<QuantitySelector defaultValue={1000} formatOptions={{ useGrouping: true }} />);

    const expected = new Intl.NumberFormat(undefined, { useGrouping: true }).format(1000);
    const value = screen.getByRole('spinbutton');

    expect(value.textContent).toBe(expected);
    expect(value.getAttribute('aria-valuetext')).toBe(expected);

    fireEvent.click(value);

    // The input edits the raw number, not the formatted text
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('1000');
  });

  it('disables the whole selector', () => {
    render(<QuantitySelector defaultValue={2} disabled />);

    const group = screen.getByRole('group');
    const value = screen.getByRole('spinbutton');

    expect(group.getAttribute('aria-disabled')).toBe('true');
    expect(group.getAttribute('data-disabled')).toBe('true');
    expect(screen.getByRole('button', { name: 'Increase' }).hasAttribute('disabled')).toBe(true);
    expect(screen.getByRole('button', { name: 'Decrease' }).hasAttribute('disabled')).toBe(true);
    expect(value.getAttribute('tabindex')).toBe('-1');
    expect(value.hasAttribute('aria-disabled')).toBe(true);

    fireEvent.click(value);
    expect(screen.queryByRole('textbox')).toBeNull();

    fireEvent.keyDown(value, { key: 'ArrowUp' });
    expect(value.textContent).toBe('2');
  });

  it('forbids the changes in read-only mode but keeps the value focusable', () => {
    render(<QuantitySelector defaultValue={2} readOnly />);

    const value = screen.getByRole('spinbutton');

    expect(screen.getByRole('button', { name: 'Increase' }).hasAttribute('disabled')).toBe(true);
    expect(screen.getByRole('button', { name: 'Decrease' }).hasAttribute('disabled')).toBe(true);
    expect(value.getAttribute('tabindex')).toBe('0');
    expect(value.getAttribute('aria-readonly')).toBe('true');

    value.focus();
    expect(document.activeElement).toBe(value);

    fireEvent.click(value);
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(document.activeElement).toBe(value);

    fireEvent.keyDown(value, { key: 'ArrowUp' });
    expect(value.textContent).toBe('2');
  });

  it('starts the long press after the delay, speeds it up and commits on release', () => {
    vi.useFakeTimers();

    const onChange = vi.fn();
    const onChangeCommit = vi.fn();

    render(
      <QuantitySelector
        defaultValue={0}
        min={0}
        max={100}
        longPressDelay={100}
        longPressInterval={50}
        longPressMinInterval={10}
        longPressAcceleration={0.5}
        onChange={onChange}
        onChangeCommit={onChangeCommit}
      />,
    );

    const increase = screen.getByRole('button', { name: 'Increase' });

    fireEvent.pointerDown(increase, { pointerId: 1, button: 0 });
    expect(onChange).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(100));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(increase.getAttribute('data-pressed')).toBe('true');
    expect(onChangeCommit).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(50));

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(2);

    // The next interval is 25 ms: 50 * 0.5
    act(() => vi.advanceTimersByTime(25));

    expect(onChange).toHaveBeenCalledTimes(3);
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(onChangeCommit).not.toHaveBeenCalled();

    fireEvent.pointerUp(increase, { pointerId: 1 });

    expect(onChangeCommit).toHaveBeenCalledTimes(1);
    expect(onChangeCommit).toHaveBeenLastCalledWith(3);
    expect(increase.getAttribute('data-pressed')).toBeNull();

    // The pointer click after the long press must not add one more step
    fireEvent.click(increase);
    expect(onChange).toHaveBeenCalledTimes(3);

    // A keyboard activation is a new interaction and must work
    fireEvent.keyDown(increase, { key: 'Enter' });
    fireEvent.click(increase);
    expect(onChange).toHaveBeenCalledTimes(4);
  });

  it('changes once by the click when the button is released before the delay', () => {
    vi.useFakeTimers();

    const onChange = vi.fn();

    render(
      <QuantitySelector
        defaultValue={0}
        min={0}
        max={10}
        onChange={onChange}
        longPressDelay={500}
      />,
    );

    const increase = screen.getByRole('button', { name: 'Increase' });

    fireEvent.pointerDown(increase, { pointerId: 1, button: 0 });
    fireEvent.pointerUp(increase, { pointerId: 1 });
    fireEvent.click(increase, { detail: 1 });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(1);

    act(() => vi.advanceTimersByTime(1000));

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('cancels the long press on pointercancel and on the finger movement', () => {
    vi.useFakeTimers();

    const onChange = vi.fn();

    render(
      <QuantitySelector
        defaultValue={0}
        min={0}
        max={10}
        onChange={onChange}
        longPressDelay={100}
        longPressInterval={50}
      />,
    );

    const increase = screen.getByRole('button', { name: 'Increase' });

    fireEvent.pointerDown(increase, { pointerId: 1, button: 0, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(increase, { pointerId: 1, clientX: 20, clientY: 0 });

    act(() => vi.advanceTimersByTime(1000));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.pointerDown(increase, { pointerId: 2, button: 0, clientX: 0, clientY: 0 });
    fireEvent.pointerCancel(increase, { pointerId: 2 });

    act(() => vi.advanceTimersByTime(1000));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('stops the long press at the bound', () => {
    vi.useFakeTimers();

    const onChange = vi.fn();

    render(
      <QuantitySelector
        defaultValue={0}
        min={0}
        max={2}
        onChange={onChange}
        longPressDelay={100}
        longPressInterval={50}
      />,
    );

    const increase = screen.getByRole('button', { name: 'Increase' });

    fireEvent.pointerDown(increase, { pointerId: 1, button: 0 });
    act(() => vi.advanceTimersByTime(1000));

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('spinbutton').textContent).toBe('2');
    expect(increase.hasAttribute('disabled')).toBe(true);
    expect(increase.getAttribute('data-pressed')).toBeNull();
  });

  it('cancels the long press when the button or the window loses the focus', () => {
    vi.useFakeTimers();

    const onChange = vi.fn();

    render(
      <QuantitySelector
        defaultValue={0}
        min={0}
        max={10}
        onChange={onChange}
        longPressDelay={100}
      />,
    );

    const increase = screen.getByRole('button', { name: 'Increase' });

    increase.focus();
    fireEvent.pointerDown(increase, { pointerId: 1, button: 0 });
    fireEvent.blur(increase);
    act(() => vi.advanceTimersByTime(1000));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.pointerDown(increase, { pointerId: 2, button: 0 });
    fireEvent(window, new Event('blur'));
    act(() => vi.advanceTimersByTime(1000));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps the long press interval when reduced motion is requested', () => {
    vi.useFakeTimers();
    mockMatchMedia(true);

    const onChange = vi.fn();

    render(
      <QuantitySelector
        defaultValue={0}
        min={0}
        max={100}
        longPressDelay={100}
        longPressInterval={50}
        longPressMinInterval={10}
        longPressAcceleration={0.5}
        onChange={onChange}
      />,
    );

    const increase = screen.getByRole('button', { name: 'Increase' });

    fireEvent.pointerDown(increase, { pointerId: 1, button: 0 });
    act(() => vi.advanceTimersByTime(100));
    expect(onChange).toHaveBeenCalledTimes(1);

    act(() => vi.advanceTimersByTime(50));
    expect(onChange).toHaveBeenCalledTimes(2);

    // With the speed-up the next step would happen in 25 ms
    act(() => vi.advanceTimersByTime(30));
    expect(onChange).toHaveBeenCalledTimes(2);

    act(() => vi.advanceTimersByTime(20));
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it('clears the long press timers on unmount', () => {
    vi.useFakeTimers();

    const onChange = vi.fn();
    const { unmount } = render(
      <QuantitySelector defaultValue={0} onChange={onChange} longPressDelay={100} />,
    );

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Increase' }), {
      pointerId: 1,
      button: 0,
    });

    unmount();

    act(() => vi.advanceTimersByTime(1000));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('updates the live region after the changes stop', () => {
    vi.useFakeTimers();

    render(<QuantitySelector defaultValue={1} />);

    const liveRegion = document.querySelector('[aria-live="polite"]');

    expect(liveRegion?.textContent).toBe('');

    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));

    expect(liveRegion?.textContent).toBe('');

    act(() => vi.advanceTimersByTime(299));
    expect(liveRegion?.textContent).toBe('');

    act(() => vi.advanceTimersByTime(1));
    expect(liveRegion?.textContent).toBe('2');
  });

  it('renders the hidden input with the name and the current value', () => {
    const { container } = render(<QuantitySelector defaultValue={3} name="quantity" />);
    const hidden = container.querySelector('input[type="hidden"]') as HTMLInputElement;

    expect(hidden.name).toBe('quantity');
    expect(hidden.value).toBe('3');

    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));

    expect(hidden.value).toBe('4');
  });

  it('lets a part of the selector be overridden', () => {
    render(<QuantitySelector defaultValue={5} overrides={{ Value: CustomValue }} />);

    const value = screen.getByRole('spinbutton');

    expect(value.getAttribute('data-custom')).toBe('value');
    expect(value.textContent).toBe('5');
  });

  it('falls back to the safe props and warns about the invalid ones in development', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    const { unmount } = render(
      <QuantitySelector defaultValue={3} min={10} max={5} step={0} longPressAcceleration={1} />,
    );

    expect(screen.getByRole('spinbutton').textContent).toBe('10');
    expect(error).toHaveBeenCalledWith(expect.stringContaining('«min»'));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('«step»'));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('«longPressAcceleration»'));
    unmount();

    // The invalid step falls back to 1
    render(<QuantitySelector defaultValue={1} step={0} />);
    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));
    expect(screen.getByRole('spinbutton').textContent).toBe('2');
  });
});
