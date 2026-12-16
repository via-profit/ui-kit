import { useUiMessages } from '../UiMessagesProvider';
import * as React from 'react';
import styled from '../ThemeProvider/styled';
import { css } from '@emotion/react';

import type { Size } from '../ThemeProvider/size';
import SpinnerCircle, { DEFAULT_SIZE, toCssSize } from './SpinnerCircle';

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  /**
   * Spinner diameter: `small` (1.2em), `medium` (2.4em), `large` (4em),
   * a number in pixels or any CSS length (`'1em'`, `'3rem'`)\
   * \
   * **Default**: `medium`
   */
  readonly size?: Size | number | string;

  /**
   * If `true`, the spinner takes all the free space of a flex parent and is centered in it
   * (e.g. in place of an empty list). If `false`, it takes only its own size\
   * \
   * **Default**: `true`
   */
  readonly fill?: boolean;
}

const Container = styled.span<{ readonly $fill: boolean }>`
  justify-content: center;
  align-items: center;
  ${({ $fill }) =>
    $fill
      ? css`
          height: 100%;
          flex: 1;
          display: flex;
          flex-direction: column;
          text-align: center;
        `
      : css`
          display: inline-flex;
          vertical-align: middle;
        `}
`;

/**
 * Inline loading spinner: takes place in the layout, e.g. inside a button, a field or a list
 */
const Spinner: React.ForwardRefRenderFunction<HTMLSpanElement, SpinnerProps> = (props, ref) => {
  const messages = useUiMessages();
  const { size = DEFAULT_SIZE, fill = true, ...nativeProps } = props;

  return (
    // Announced by screen readers; the label can be replaced by the props
    <Container role="status" aria-label={messages.loading} {...nativeProps} $fill={fill} ref={ref}>
      <SpinnerCircle $size={toCssSize(size)} />
    </Container>
  );
};

const SpinnerWithRef = React.forwardRef(Spinner);
SpinnerWithRef.displayName = 'Spinner';

export default SpinnerWithRef;
