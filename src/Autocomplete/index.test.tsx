import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Autocomplete, { AutocompleteItem } from './index';

const items = ['one', 'two', 'three'];
const selectedItemToString = (item: string) => item;

type HarnessProps = {
  readonly value?: string | null;
  readonly defaultValue?: string | null;
  readonly onChange?: (value: string | null) => void;
};

const AutocompleteHarness: React.FC<HarnessProps> = props => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <Autocomplete
      items={items}
      isOpen={isOpen}
      onRequestOpen={() => setIsOpen(true)}
      onRequestClose={() => setIsOpen(false)}
      selectedItemToString={selectedItemToString}
      label="Item"
      {...props}
    >
      {({ item }, itemProps) => (
        <AutocompleteItem {...itemProps} key={item}>
          {item}
        </AutocompleteItem>
      )}
    </Autocomplete>
  );
};

describe('Autocomplete', () => {
  it('keeps the selected value itself when uncontrolled', () => {
    const onChange = vi.fn();

    render(<AutocompleteHarness defaultValue="one" onChange={onChange} />);

    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('one');

    fireEvent.focus(input);
    fireEvent.click(screen.getByRole('option', { name: 'two' }));

    expect(input.value).toBe('two');
    expect(onChange).toHaveBeenCalledWith('two');
  });

  it('does not fall back to defaultValue in the controlled mode', () => {
    render(<AutocompleteHarness value={null} defaultValue="three" />);

    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('');
  });

  it('shows only the controlled value', () => {
    const onChange = vi.fn();

    const { rerender } = render(<AutocompleteHarness value="one" onChange={onChange} />);

    const input = screen.getByRole('textbox') as HTMLInputElement;

    fireEvent.focus(input);
    fireEvent.click(screen.getByRole('option', { name: 'two' }));

    expect(onChange).toHaveBeenCalledWith('two');
    expect(input.value).toBe('one');

    rerender(<AutocompleteHarness value="two" onChange={onChange} />);

    expect(input.value).toBe('two');
  });
});
