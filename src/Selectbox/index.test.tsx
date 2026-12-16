import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Selectbox, { SelectboxItem } from './index';

const items = ['one', 'two', 'three'];
const selectedItemToString = (item: string) => item;

type HarnessProps = {
  readonly value?: string | null;
  readonly defaultValue?: string;
  readonly onChange?: (value: string | null) => void;
};

const SelectboxHarness: React.FC<HarnessProps> = props => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <Selectbox
      items={items}
      isOpen={isOpen}
      onRequestOpen={() => setIsOpen(true)}
      onRequestClose={() => setIsOpen(false)}
      selectedItemToString={selectedItemToString}
      label="Item"
      {...props}
    >
      {({ item }, itemProps) => (
        <SelectboxItem {...itemProps} key={item}>
          {item}
        </SelectboxItem>
      )}
    </Selectbox>
  );
};

const renderSelectbox = (props: HarnessProps) => render(<SelectboxHarness {...props} />);

describe('Selectbox', () => {
  it('keeps the selected value itself when uncontrolled', () => {
    const onChange = vi.fn();

    renderSelectbox({ defaultValue: 'one', onChange });

    expect(screen.getByRole('button').textContent).toBe('one');

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('option', { name: 'two' }));

    expect(screen.getByRole('button').textContent).toBe('two');
    expect(onChange).toHaveBeenCalledWith('two');
  });

  it('does not fall back to defaultValue in the controlled mode', () => {
    renderSelectbox({ value: null, defaultValue: 'three' });

    expect(screen.getByRole('button').textContent).toBe('Not set');
  });

  it('follows the value prop in the controlled mode', () => {
    const onChange = vi.fn();
    const { rerender } = renderSelectbox({ value: 'one', onChange });

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('option', { name: 'two' }));

    // The controlled selectbox shows only the value from the props
    expect(screen.getByRole('button').textContent).toBe('one');
    expect(onChange).toHaveBeenCalledWith('two');

    rerender(<SelectboxHarness value="two" onChange={onChange} />);

    expect(screen.getByRole('button').textContent).toBe('two');
  });
});

it('allows a full width button to shrink while retaining the fixed width default', () => {
  const field = (fullWidth: boolean) => (
    <Selectbox fullWidth={fullWidth} items={items} selectedItemToString={selectedItemToString}>
      {() => <span />}
    </Selectbox>
  );
  const { rerender } = render(field(false));
  const wrapper = screen.getByRole('button').parentElement!;
  expect(getComputedStyle(wrapper).minWidth).toBe('16em');
  rerender(field(true));
  expect(parseFloat(getComputedStyle(wrapper).minWidth)).toBe(0);
  expect(getComputedStyle(wrapper).width).toBe('100%');
});
