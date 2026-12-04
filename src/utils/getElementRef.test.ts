import React from 'react';
import { describe, expect, it } from 'vitest';

import getElementRef from './getElementRef';

describe('getElementRef', () => {
  it('reads the ref from the props on React 19', () => {
    const ref = React.createRef<HTMLDivElement>();
    const element = React.createElement('div', { ref });

    expect(getElementRef<HTMLDivElement>(element)).toBe(ref);
  });
});
