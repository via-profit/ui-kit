import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import DateRangePicker from './index';

const date = (n: number) => new Date(2026, 0, n);
const clickDay = (day: number) =>
  fireEvent.click(document.querySelector('[data-date="2026-0-' + day + '"]')!);
it('commits only completed ranges and cancels drafts on escape', () => {
  const change = vi.fn();
  render(<DateRangePicker label="Period" defaultValue={[date(4), date(7)]} onChange={change} />);
  const field = screen.getByRole('textbox');
  fireEvent.keyDown(field, { key: 'Enter' });
  expect(document.activeElement?.getAttribute('data-date')).toBe('2026-0-4');
  clickDay(12);
  expect(change).not.toHaveBeenCalled();
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
  expect(document.activeElement).toBe(field);
  fireEvent.click(field);
  clickDay(15);
  clickDay(10);
  expect(change.mock.calls).toEqual([[[date(10), date(15)]]]);
  expect(screen.queryByRole('dialog')).toBeNull();
});
it('shows open boundaries, checks presets and lets the parent control selection', () => {
  const change = vi.fn();
  render(
    <DateRangePicker
      defaultOpen
      value={[null, date(5)]}
      minDate={date(3)}
      quickRanges={[
        { label: 'Early', value: [date(1), date(2)] },
        { label: 'Valid', value: [date(3), null] },
      ]}
      onChange={change}
    />,
  );
  const field = screen.getByRole('textbox') as HTMLInputElement;
  expect(field.value.startsWith('…')).toBe(true);
  fireEvent.click(screen.getByText('Early'));
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Valid'));
  expect(change).toHaveBeenCalledWith([date(3), null]);
  expect(field.value.startsWith('…')).toBe(true);
  fireEvent.click(field);
  fireEvent.click(screen.getByText('Reset'));
  expect(change).toHaveBeenLastCalledWith(null);
});
