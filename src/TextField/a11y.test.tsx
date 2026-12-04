import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Autocomplete from '../Autocomplete';
import DatePicker from '../DatePicker';
import MaskedField from '../MaskedField';
import PhoneField from '../PhoneField';
import phoneTemplates from '../PhoneField/templates';
import Selectbox from '../Selectbox';
import TextArea from '../TextArea';
import TextField from '../TextField';

const expectErrorWiring = (control: HTMLElement, message: string) => {
  expect(control.getAttribute('aria-invalid')).toBe('true');

  const describedBy = control.getAttribute('aria-describedby') ?? '';
  expect(describedBy).not.toBe('');

  const errorText = describedBy
    .split(' ')
    .map(id => document.getElementById(id))
    .find(Boolean);

  expect(errorText?.textContent).toBe(message);
};

describe('the error wiring of the fields', () => {
  it('describes the TextField input by the error text', () => {
    const { getByRole } = render(<TextField label="Name" error errorText="Required" />);

    expectErrorWiring(getByRole('textbox'), 'Required');
  });

  it('merges the user aria-describedby with the error text', () => {
    const { getByRole } = render(
      <>
        <span id="hint">Hint</span>
        <TextField label="Name" error errorText="Required" aria-describedby="hint" />
      </>,
    );

    const input = getByRole('textbox');
    const ids = input.getAttribute('aria-describedby')?.split(' ') ?? [];

    expect(ids).toContain('hint');
    expect(ids.some(id => document.getElementById(id)?.textContent === 'Required')).toBe(true);
  });

  it('does not describe a field without an error', () => {
    const { getByRole } = render(<TextField label="Name" errorText="Required" />);
    const input = getByRole('textbox');

    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.getAttribute('aria-describedby')).toBeNull();
  });

  it('describes the TextArea by the error text', () => {
    const { getByRole } = render(<TextArea label="Comment" error errorText="Required" />);

    expectErrorWiring(getByRole('textbox'), 'Required');
  });

  it('describes the Selectbox button by the error text', () => {
    const { getByRole } = render(
      <Selectbox
        items={['one', 'two']}
        value="one"
        onChange={() => {}}
        selectedItemToString={item => `${item}`}
        label="Item"
        error
        errorText="Required"
      >
        {({ item }) => <span>{item}</span>}
      </Selectbox>,
    );

    expectErrorWiring(getByRole('button'), 'Required');
  });

  it('describes the MaskedField input by the error text', () => {
    const { getByRole } = render(
      <MaskedField
        mask={[/\d/, /\d/, /\d/]}
        value=""
        onChange={() => {}}
        label="Code"
        error
        errorText="Required"
      />,
    );

    expectErrorWiring(getByRole('textbox'), 'Required');
  });

  it('describes the PhoneField input by the error text', () => {
    const { getByRole } = render(
      <PhoneField
        value=""
        onChange={() => {}}
        templates={phoneTemplates}
        label="Phone"
        error
        errorText="Required"
      />,
    );

    expectErrorWiring(getByRole('textbox'), 'Required');
  });

  it('describes the DatePicker input by the error text', () => {
    const { getByRole } = render(
      <DatePicker
        template="dd.mm.yyyy"
        value={null}
        onChange={() => {}}
        label="Date"
        error
        errorText="Required"
      />,
    );

    expectErrorWiring(getByRole('textbox'), 'Required');
  });

  it('describes the multiple Autocomplete input by the error text', () => {
    const { getByRole } = render(
      <Autocomplete
        multiple
        items={['one', 'two']}
        value={[]}
        onChange={() => {}}
        selectedItemToString={item => `${item}`}
        label="Items"
        error
        errorText="Required"
      >
        {({ item }) => <span>{item}</span>}
      </Autocomplete>,
    );

    expectErrorWiring(getByRole('textbox'), 'Required');
  });

  it('describes the Autocomplete input by the error text', () => {
    const { getByRole } = render(
      <Autocomplete
        items={['one', 'two']}
        value={null}
        onChange={() => {}}
        selectedItemToString={item => `${item}`}
        label="Item"
        error
        errorText="Required"
      >
        {({ item }) => <span>{item}</span>}
      </Autocomplete>,
    );

    expectErrorWiring(getByRole('textbox'), 'Required');
  });
});
