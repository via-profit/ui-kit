import React from 'react';
import { it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ActionMenu from './index';

it('navigates actions, skipping separators and disabled items', async () => {
  const select = vi.fn();
  render(
    <ActionMenu
      label="Actions"
      items={[
        { id: 'one', label: 'Edit' },
        { id: 'two', label: 'Locked', disabled: true },
        { id: 'three', label: 'Delete', separatorBefore: true, danger: true },
      ]}
      onSelect={select}
    />,
  );
  const trigger = screen.getByRole('button');
  fireEvent.click(trigger);
  const menu = screen.getByRole('menu', { name: 'Actions' });
  await waitFor(() => expect(document.activeElement).toBe(menu));
  fireEvent.click(screen.getByText('Locked'));
  expect(select).not.toHaveBeenCalled();
  fireEvent.keyDown(menu, { code: 'ArrowDown' });
  expect(menu.getAttribute('aria-activedescendant')).toBe(
    screen.getByRole('menuitem', { name: 'Delete' }).id,
  );
  fireEvent.keyDown(menu, { code: 'Enter' });
  expect(select).toHaveBeenCalledWith('three');
  expect(screen.queryByRole('menu')).toBeNull();
  expect(document.activeElement).toBe(trigger);
});
