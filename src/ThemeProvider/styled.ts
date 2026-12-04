import emotionStyled from '@emotion/styled';
import type { Theme } from '@emotion/react';

import { resolveTheme } from './theme';

type StyleProps = { readonly theme?: Theme } & Record<string, unknown>;

/**
 * The styles of the kit read `theme.color`, `theme.spacing` and so on.
 * Emotion passes the theme from the context, and without a provider it is an empty object:
 * every style function gets the resolved theme instead, so the components render without a provider
 */
const withFallbackTheme = (args: readonly unknown[]): unknown[] =>
  args.map(arg => {
    if (typeof arg !== 'function') {
      return arg;
    }

    return (props: StyleProps) =>
      (arg as (styleProps: StyleProps) => unknown)({
        ...props,
        theme: resolveTheme(props?.theme),
      });
  });

const emotionCreate = emotionStyled as unknown as (
  tag: unknown,
  options?: unknown,
) => (...args: unknown[]) => unknown;

const createStyled =
  (tag: unknown, options?: unknown) =>
  (...args: unknown[]) =>
    emotionCreate(tag, options)(...withFallbackTheme(args));

// The HTML and SVG tags: `styled.div`, `styled.input`, `styled.path` and so on
const isTagName = (prop: string) => /^[a-z][a-zA-Z0-9]*$/.test(prop);

const styled = new Proxy(createStyled, {
  get(target, prop, receiver) {
    if (typeof prop !== 'string' || prop in target || !isTagName(prop)) {
      return Reflect.get(target, prop, receiver);
    }

    return createStyled(prop);
  },
}) as unknown as typeof emotionStyled;

export default styled;
