import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it } from 'vitest';
import FormSection from './index';

it('reveals errors without remounting controls or moving focus', () => {
  const field = (invalid: boolean) => (
    <FormSection
      header="Contact"
      summary="Summary"
      collapsible
      defaultOpen={false}
      invalid={invalid}
      errorText="Invalid"
    >
      <input />
    </FormSection>
  );
  const view = render(field(false));
  const button = screen.getByRole('button');
  const input = screen.getByRole('textbox', { hidden: true });
  expect(button.textContent).toContain('Summary');
  button.focus();
  view.rerender(field(true));
  expect(screen.getByRole('alert').textContent).toBe('Invalid');
  expect(button.getAttribute('aria-expanded')).toBe('true');
  expect(document.activeElement).toBe(button);
  expect(screen.getByRole('textbox')).toBe(input);
  view.rerender(field(false));
  fireEvent.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('true');
});
it('renders actions on a static section', () => {
  render(
    <FormSection header="Name" actions="Save">
      Details
    </FormSection>,
  );
  expect(screen.getByText('Save')).toBeTruthy();
  expect(screen.getByText('Details')).toBeTruthy();
});
