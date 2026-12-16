import React from 'react';
import { it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Popover from './index';
import Dialog from '../Modal/Dialog';

it('includes the popup in modal tab order and dismisses it alone', async () => {
  const close = vi.fn();
  function Example() {
    const [anchor, setAnchor] = React.useState<HTMLButtonElement | null>(null);

    return (
      <Dialog isOpen onRequestClose={close}>
        <button type="button" onClick={e => setAnchor(e.currentTarget)}>
          Show
        </button>
        <Popover
          role="dialog"
          label="Filters"
          anchorElement={anchor}
          isOpen={!!anchor}
          onRequestClose={() => setAnchor(null)}
        >
          <button type="button">One</button>
          <button type="button">Two</button>
        </Popover>
        <button type="button">After</button>
      </Dialog>
    );
  }
  render(<Example />);
  const trigger = screen.getByText('Show');
  fireEvent.click(trigger);
  expect(screen.getByRole('dialog', { name: 'Filters' })).toBeTruthy();
  const one = screen.getByText('One');
  one.focus();
  fireEvent.keyDown(one, { key: 'Tab' });
  expect(document.activeElement).toBe(screen.getByText('Two'));
  fireEvent.keyDown(screen.getByText('Two'), { key: 'Escape' });
  await waitFor(() => expect(document.activeElement).toBe(trigger));
  expect(close).not.toHaveBeenCalled();
  fireEvent.click(trigger);
  fireEvent.mouseDown(screen.getByText('After'));
  expect(screen.queryByText('One')).toBeNull();
});

it('bridges the trigger, panel and the next page control outside a modal', () => {
  function Example() {
    const [anchor, setAnchor] = React.useState<HTMLButtonElement | null>(null);

    return (
      <>
        <button type="button" ref={setAnchor}>
          Open
        </button>
        <Popover anchorElement={anchor} isOpen onRequestClose={() => undefined}>
          <button type="button">Inside</button>
        </Popover>
        <button type="button">After</button>
      </>
    );
  }
  render(<Example />);
  const trigger = screen.getByText('Open');
  const inside = screen.getByText('Inside');
  trigger.focus();
  fireEvent.keyDown(trigger, { key: 'Tab' });
  expect(document.activeElement).toBe(inside);
  fireEvent.keyDown(inside, { key: 'Tab', shiftKey: true });
  expect(document.activeElement).toBe(trigger);
  fireEvent.keyDown(trigger, { key: 'Tab' });
  fireEvent.keyDown(inside, { key: 'Tab' });
  expect(document.activeElement).toBe(screen.getByText('After'));
});
