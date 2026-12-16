import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import Dialog, { DialogInner, DialogHeader } from './index';

it('binds custom parts and registers a dialog mounted open', async () => {
  const close = vi.fn();
  const ids: string[] = [];
  render(
    <Dialog
      isOpen
      title="Edit"
      onRequestClose={close}
      actions="Left"
      footer="Save"
      overrides={{
        Inner: p => {
          const { dialogID } = p;
          ids.push(dialogID);

          return <DialogInner {...p} />;
        },
        Header: p => {
          const { dialogID } = p;
          ids.push(dialogID);

          return <DialogHeader {...p} />;
        },
      }}
    >
      <input />
    </Dialog>,
  );
  expect(screen.getByRole('dialog', { name: 'Edit' }).getAttribute('aria-modal')).toBe('true');
  expect(new Set(ids).size).toBe(1);
  expect(screen.getByText('Save')).toBeTruthy();
  const button = screen.getByRole('button', { name: 'Close' });
  await waitFor(() => expect(document.activeElement).toBe(button));
  fireEvent.keyDown(button, { key: 'Escape' });
  expect(close).toHaveBeenCalledOnce();
});
it('keeps plain children directly inside the legacy dialog', () => {
  render(
    <Dialog isOpen aria-label="Details" onRequestClose={() => {}}>
      <div>Content</div>
    </Dialog>,
  );
  expect(screen.getByText('Content').parentElement).toBe(
    screen.getByRole('dialog', { name: 'Details' }),
  );
});
