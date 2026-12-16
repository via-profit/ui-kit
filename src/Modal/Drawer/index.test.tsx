import React from 'react';
import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Drawer from './index';
import DrawerHeader from './DrawerHeader';

it('keeps content mounted while anchor, title and size change', () => {
  const view = render(
    <Drawer anchor="right" isOpen onRequestClose={() => {}}>
      <input />
    </Drawer>,
  );
  const field = screen.getByRole('textbox') as HTMLInputElement;
  field.value = 'edit';
  view.rerender(
    <Drawer
      anchor="bottom"
      size="full"
      header="Title"
      toolbar="tools"
      footer="footer"
      overrides={{
        Header: ({ anchor, size, ...props }) => (
          <DrawerHeader {...props} data-side={anchor} data-size={size} />
        ),
      }}
      isOpen
      onRequestClose={() => {}}
    >
      <input />
    </Drawer>,
  );
  expect(screen.getByRole('textbox')).toBe(field);
  expect(field.value).toBe('edit');
  expect(
    screen
      .getByRole('dialog', { name: 'Title' })
      .querySelector('[data-side="bottom"][data-size="full"]'),
  ).toBeTruthy();
  expect(screen.getByText('tools')).toBeTruthy();
  expect(screen.getByText('footer')).toBeTruthy();
});
