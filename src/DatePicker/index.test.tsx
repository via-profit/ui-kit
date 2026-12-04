import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import DatePicker from './index';

const initialDate = new Date(2026, 0, 5);

describe('DatePicker', () => {
  it('keeps the entered date itself when uncontrolled', () => {
    const onChange = vi.fn();

    render(
      <DatePicker
        template="dd.mm.yyyy"
        defaultValue={initialDate}
        onChange={onChange}
        label="Date"
      />,
    );

    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('05.01.2026');

    fireEvent.change(input, { target: { value: '06.01.2026' } });

    expect(input.value).toBe('06.01.2026');
    expect(onChange).toHaveBeenCalled();
  });

  it('reports the date and follows the value prop in the controlled mode', () => {
    const onChange = vi.fn();

    const { rerender } = render(
      <DatePicker template="dd.mm.yyyy" value={initialDate} onChange={onChange} label="Date" />,
    );

    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '06.01.2026' } });

    expect(onChange).toHaveBeenCalled();
    expect((onChange.mock.calls[0][0] as Date).getDate()).toBe(6);

    rerender(
      <DatePicker
        template="dd.mm.yyyy"
        value={new Date(2026, 0, 6)}
        onChange={onChange}
        label="Date"
      />,
    );

    expect(input.value).toBe('06.01.2026');
  });
});
