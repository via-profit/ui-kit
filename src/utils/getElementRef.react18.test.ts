import React from 'react';
import { describe, expect, it, vi } from 'vitest';

import getElementRef from './getElementRef';

// The React 18 branch: the ref lives outside of the props.
// Both the named module and the default export must report the old version.
// Vitest hoists this call above the imports
vi.mock('react', async importOriginal => {
  const actual = (await importOriginal()) as typeof import('react') & {
    default: Record<string, unknown>;
  };

  return {
    ...actual,
    default: { ...actual.default, version: '18.3.1' },
    version: '18.3.1',
  };
});

describe('getElementRef on React 18', () => {
  it('reads the ref from the element', () => {
    const ref = React.createRef<HTMLDivElement>();
    // A React 18 element: the ref is kept outside of the props
    const element = { ref, props: {} } as unknown as React.ReactElement;

    expect(getElementRef<HTMLDivElement>(element)).toBe(ref);
  });
});
