import React from 'react';
import { it, expect, vi } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import Button from './index';

it('blocks repeat activation, keeps the label and restores the same button', () => {
  const click = vi.fn();
  const view = render(
    <Button onClick={click} fullWidth loading>
      Save
    </Button>,
  );
  const button = screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement;
  expect(getComputedStyle(button).width).toBe('100%');
  expect(button.getAttribute('aria-busy')).toBe('true');
  expect(button.disabled).toBe(true);
  fireEvent.click(button);
  expect(click).not.toHaveBeenCalled();
  view.rerender(
    <Button onClick={click} loading loadingText="Saving">
      Save
    </Button>,
  );
  expect(screen.getByRole('button', { name: 'Saving' })).toBe(button);
  view.rerender(<Button onClick={click}>Save</Button>);
  fireEvent.click(button);
  expect(click).toHaveBeenCalledOnce();
  expect(button.disabled).toBe(false);
});
