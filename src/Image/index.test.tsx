import React from 'react';
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import Image from './index';

let images: FakeImage[] = [];

class FakeImage {
  public onload: (() => void) | null = null;
  public src = '';

  constructor() {
    images.push(this);
  }
}

beforeEach(() => {
  images = [];
  vi.stubGlobal('Image', FakeImage);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const load = (image: FakeImage) => {
  act(() => image.onload?.());
};

it('updates the source when src changes without a thumbnail', () => {
  const view = render(<Image src="/first.jpg" alt="" />);
  const image = view.container.querySelector('img')!;

  expect(image.getAttribute('src')).toBe('/first.jpg');

  view.rerender(<Image src="/second.jpg" alt="" />);

  expect(image.getAttribute('src')).toBe('/second.jpg');
});

it('keeps the thumbnail until the current full image loads', () => {
  const view = render(<Image src="/first.jpg" thumb="/thumb.jpg" alt="" />);
  const image = view.container.querySelector('img')!;

  expect(image.getAttribute('src')).toBe('/thumb.jpg');
  expect(images.map(item => item.src)).toEqual(['/first.jpg']);

  load(images[0]);

  expect(image.getAttribute('src')).toBe('/first.jpg');

  view.rerender(<Image src="/second.jpg" thumb="/thumb.jpg" alt="" />);

  expect(image.getAttribute('src')).toBe('/thumb.jpg');
  expect(images.map(item => item.src)).toEqual(['/first.jpg', '/second.jpg']);

  // the load of the previous file no longer has the right to replace the current image
  load(images[0]);
  expect(image.getAttribute('src')).toBe('/thumb.jpg');

  load(images[1]);
  expect(image.getAttribute('src')).toBe('/second.jpg');
});
