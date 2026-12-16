// @vitest-environment node
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { it, expect } from 'vitest';
import ThemeProvider, { createTheme } from './index';
import TextField from '../TextField';
import H1 from '../Typography/H1';
import Selectbox from '../Selectbox';

it('applies custom field, heading, radius and motion tokens', () => {
  const theme = createTheme({
    color: { border: '#123456', fieldBackground: '#654321' },
    typography: { h1: { fontSize: '49px' } },
    shape: { radius: { md: '17px' } },
    motion: { normal: 333 },
  });
  for (const field of [
    <TextField key="a" />,
    <Selectbox key="b" items={['a']} selectedItemToString={s => s}>
      {() => <span />}
    </Selectbox>,
  ]) {
    const html = renderToStaticMarkup(
      <ThemeProvider theme={theme}>
        <H1>Hi</H1>
        {field}
      </ThemeProvider>,
    );
    for (const value of [
      theme.color.border.toString(),
      theme.color.fieldBackground.toString(),
      '49px',
      '17px',
      '333ms',
    ])
      expect(html).toContain(value);
  }
});
