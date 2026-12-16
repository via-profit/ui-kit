import React from 'react';
import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import FormField from './index';
import TextField from '../TextField';
import TextArea from '../TextArea';
import Selectbox from '../Selectbox';

it('connects each control to its own hint, error and external description', () => {
  const field = { hint: 'hint', error: true, errorText: 'bad', 'aria-describedby': 'extra' };
  render(
    <>
      <FormField {...field} required disabled label="name">
        <input />
      </FormField>
      <TextField {...field} />
      <TextArea {...field} />
      <Selectbox {...field} items={['a']} selectedItemToString={s => s}>
        {() => <span />}
      </Selectbox>
    </>,
  );
  const controls = [...screen.getAllByRole('textbox'), screen.getByRole('button')];
  expect(new Set(controls.map(el => el.id)).size).toBe(4);
  for (const el of controls) {
    expect(el.getAttribute('aria-describedby')).toBe(
      'extra ' + el.id + '-hint ' + el.id + '-error',
    );
    expect(document.getElementById(el.id + '-hint')?.textContent).toBe('hint');
    expect(el.getAttribute('aria-invalid')).toBe('true');
  }
  expect(screen.getByLabelText('name').getAttribute('aria-required')).toBe('true');
  expect(screen.getByLabelText('name').hasAttribute('disabled')).toBe(true);
});
