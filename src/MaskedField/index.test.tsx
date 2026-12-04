import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import MaskedField from './index';

describe('MaskedField', () => {
  it('keeps the typed text itself when uncontrolled', () => {
    const onChange = vi.fn();

    render(
      <MaskedField mask={[/\d/, /\d/, /\d/]} defaultValue="123" onChange={onChange} label="Code" />,
    );

    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('123');

    fireEvent.change(input, { target: { value: '4567' } });

    expect(input.value).toBe('456');
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ text: '456', isValid: true }),
      expect.anything(),
    );
  });

  it('follows the value prop in the controlled mode', () => {
    const onChange = vi.fn();

    const { rerender } = render(
      <MaskedField mask={[/\d/, /\d/, /\d/]} value="123" onChange={onChange} label="Code" />,
    );

    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '4567' } });

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ text: '456' }),
      expect.anything(),
    );

    rerender(
      <MaskedField mask={[/\d/, /\d/, /\d/]} value="789" onChange={onChange} label="Code" />,
    );
    expect(input.value).toBe('789');
  });
});
