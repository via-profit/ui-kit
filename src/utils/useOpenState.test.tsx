import React from 'react';
import { it, expect, vi } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import Selectbox, { SelectboxItem } from '../Selectbox';
import Autocomplete, { AutocompleteItem } from '../Autocomplete';
import DatePicker from '../DatePicker';

const items = ['one', 'two'];
it('lets the selectbox manage opening independently from selection', () => {
  const onOpenChange = vi.fn();
  const legacy = vi.fn();
  render(
    <Selectbox
      items={items}
      selectedItemToString={s => s}
      onOpenChange={onOpenChange}
      onRequestOpen={legacy}
    >
      {({ item }, p) => (
        <SelectboxItem {...p} key={item}>
          {item}
        </SelectboxItem>
      )}
    </Selectbox>,
  );
  fireEvent.click(screen.getByRole('button'));
  expect(legacy).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByText('two'));
  expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
});
it('opens autocomplete on input once and closes on escape', () => {
  const change = vi.fn();
  render(
    <Autocomplete
      items={items}
      selectedItemToString={s => s}
      openOnFocus={false}
      onOpenChange={change}
    >
      {({ item }, p) => (
        <AutocompleteItem {...p} key={item}>
          {item}
        </AutocompleteItem>
      )}
    </Autocomplete>,
  );
  const input = screen.getByRole('textbox');
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: 'tw' } });
  expect(screen.getByRole('listbox')).toBeTruthy();
  fireEvent.keyDown(input, { key: 'Escape', code: 'Escape' });
  expect(change.mock.calls).toEqual([[true], [false]]);
});
it('keeps the calendar controlled even with defaultOpen', () => {
  const change = vi.fn();
  render(<DatePicker template="dd.mm.yyyy" defaultOpen isOpen={false} onOpenChange={change} />);
  fireEvent.click(screen.getByRole('button'));
  expect(change).toHaveBeenCalledWith(true);
  expect(screen.queryByRole('dialog')).toBeNull();
});
