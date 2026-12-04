import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import PhoneField from './index';
import phoneTemplates from './templates';

describe('PhoneField', () => {
  it('keeps the typed phone itself when uncontrolled', () => {
    const onChange = vi.fn();

    render(
      <PhoneField
        templates={phoneTemplates}
        defaultValue="+7 (987) 654-32-10"
        onChange={onChange}
        label="Phone"
      />,
    );

    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('+7 (987) 654-32-10');

    fireEvent.change(input, { target: { value: '+79876543211' } });

    expect(input.value).toBe('+7 (987) 654-32-11');
    expect(onChange).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ value: '+7 (987) 654-32-11' }),
    );
  });
});
