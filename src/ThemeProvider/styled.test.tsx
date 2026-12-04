import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import createTheme from './createTheme';
import styled from './styled';

const Box = styled.div`
  color: ${({ theme }) => theme.color.error.toString()};
  padding: ${({ theme }) => theme.spacing.md};
`;

const Tagged = styled.span<{ $active: boolean }>`
  display: ${({ $active }) => ($active ? 'block' : 'inline')};
  color: ${({ theme }) => theme.color.accentPrimary.toString()};
`;

const BaseDiv = (props: React.HTMLAttributes<HTMLDivElement>) => <div {...props} />;

const NoForward = styled(BaseDiv, {
  shouldForwardProp: prop => prop !== 'data-secret',
})`
  color: ${({ theme }) => theme.color.error.toString()};
`;

describe('the styled wrapper', () => {
  it('gives the style functions the default theme without a provider', () => {
    const { container } = render(<Box />);

    expect(getComputedStyle(container.firstElementChild as Element).color).toBe('rgb(255, 43, 43)');
    expect(getComputedStyle(container.firstElementChild as Element).padding).toBe('1em');
  });

  it('keeps the tag properties, the custom props and the ordinary props', () => {
    const { getByTestId } = render(<Tagged $active data-testid="tag" />);
    const element = getByTestId('tag');

    expect(getComputedStyle(element).display).toBe('block');
    expect(getComputedStyle(element).color).toBe('rgb(0, 153, 0)');
    // The transient prop does not reach the DOM
    expect(element.hasAttribute('$active')).toBe(false);
  });

  it('keeps the Emotion options of the styled call', () => {
    const { container } = render(<NoForward data-secret="x" data-open="y" />);
    const element = container.firstElementChild as Element;

    expect(element.hasAttribute('data-secret')).toBe(false);
    expect(element.getAttribute('data-open')).toBe('y');
  });

  it('prefers the theme passed in the props', () => {
    const theme = createTheme({ color: { error: '#123456' } });
    const { container } = render(<Box theme={theme} />);

    expect(getComputedStyle(container.firstElementChild as Element).color).toBe('rgb(18, 52, 86)');
  });
});
