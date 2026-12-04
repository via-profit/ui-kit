import React from 'react';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ErrorBoundary from './index';

const Boom = () => {
  throw new Error('boom');
};

describe('ErrorBoundary', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports the error and renders the custom fallback', () => {
    // React prints the caught error to the console: the test checks the report, not the log
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const onError = vi.fn();

    render(
      <ErrorBoundary onError={onError} fallback={<span>Fallback</span>}>
        <Boom />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Fallback')).toBeTruthy();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBeInstanceOf(Error);
  });
});
