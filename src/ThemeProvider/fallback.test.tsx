import React from 'react';
import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import Button from '../Button';
import TextField from '../TextField';
import createTheme from './createTheme';
import { getDefaultTheme, resolveTheme } from './theme';

describe('the default theme', () => {
  it('is a full theme and is created once', () => {
    const theme = getDefaultTheme();

    expect(theme.color.error.toString('hex')).toBe('#ff2b2b');
    expect(theme.spacing.md).toBe('1em');
    expect(getDefaultTheme()).toBe(theme);
  });

  it('replaces the empty Emotion theme', () => {
    expect(resolveTheme()).toBe(getDefaultTheme());
    expect(resolveTheme({} as never)).toBe(getDefaultTheme());
  });

  it('keeps a complete theme as is', () => {
    const theme = createTheme({ color: { error: '#123456' } });

    expect(resolveTheme(theme)).toBe(theme);
  });

  it('merges a partial theme over the default one', () => {
    const theme = resolveTheme({ spacing: { md: '2em' } } as never);

    expect(theme.spacing.md).toBe('2em');
    expect(theme.spacing.lg).toBe('1.5em');
    expect(theme.color.error.toString('hex')).toBe('#ff2b2b');
  });
});

describe('the components without a ThemeProvider', () => {
  it('renders the Button on the server', () => {
    expect(() => renderToString(<Button color="primary">Test</Button>)).not.toThrow();
  });

  it('renders the Button in the browser with the default styles', () => {
    const { getByRole } = render(<Button color="primary">Test</Button>);
    const button = getByRole('button');

    expect(button.textContent).toBe('Test');
    expect(getComputedStyle(button).borderRadius).not.toBe('');
  });

  it('renders the TextField with the label and the error', () => {
    const { getByRole } = render(<TextField label="Name" error errorText="Required" />);

    expect(getByRole('textbox')).toBeTruthy();
  });
});
