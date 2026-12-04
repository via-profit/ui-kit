import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Avatar from '../Avatar';
import Pagination from '../Pagination';
import Spinner from '../LoadingIndicator/Spinner';
import { SIZES, sizeValue } from './size';

describe('the size scale', () => {
  it('goes from the most compact size to the largest', () => {
    expect(SIZES).toEqual(['small', 'medium', 'large']);
  });

  it('picks the value by the size name', () => {
    expect(sizeValue('small', { small: 1, medium: 2, large: 3 })).toBe(1);
    expect(sizeValue('large', { small: 1, medium: 2, large: 3 })).toBe(3);
  });

  it('changes the font size of the pagination', () => {
    const { rerender } = render(<Pagination count={10} page={1} onChange={vi.fn()} size="small" />);

    const nav = screen.getByRole('navigation');
    expect(getComputedStyle(nav).fontSize).toBe('0.8em');

    rerender(<Pagination count={10} page={1} onChange={vi.fn()} size="large" />);
    expect(getComputedStyle(nav).fontSize).toBe('1.2em');
  });

  it('resolves the named sizes of the avatar', () => {
    const { container, rerender } = render(<Avatar size="small">VP</Avatar>);

    expect(getComputedStyle(container.firstElementChild as Element).width).toBe('2em');

    rerender(<Avatar size="large">VP</Avatar>);
    expect(getComputedStyle(container.firstElementChild as Element).width).toBe('3.5em');

    // Any other string stays a CSS length
    rerender(<Avatar size="48px">VP</Avatar>);
    expect(getComputedStyle(container.firstElementChild as Element).width).toBe('48px');
  });

  it('resolves the named sizes of the spinner', () => {
    const { container, rerender } = render(<Spinner size="small" />);

    const circle = () => container.querySelector('span > span') as Element;
    expect(getComputedStyle(circle()).width).toBe('1.2em');

    rerender(<Spinner size="large" />);
    expect(getComputedStyle(circle()).width).toBe('4em');
  });
});
