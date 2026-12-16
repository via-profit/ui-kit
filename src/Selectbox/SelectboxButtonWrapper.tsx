import * as React from 'react';
import styled from '../ThemeProvider/styled';

import { fieldHeight, motionStyles, FIELD_TEXT_SCALE } from '../ThemeProvider/tokens';

export type SelectboxButtonWrapperProps = React.HTMLAttributes<HTMLDivElement> & {
  readonly fullWidth?: boolean;
  readonly error?: boolean;
  readonly isOpen: boolean;
};

const Wrapper = styled.div<{
  $fullWidth?: boolean;
  $error?: boolean;
}>`
  ${motionStyles}
  min-width: ${({ $fullWidth }) => ($fullWidth ? '0' : '16em')};
  font-size: ${FIELD_TEXT_SCALE}em;
  text-align: left;
  max-width: ${({ $fullWidth }) => ($fullWidth ? '100%' : '16em')};
  display: flex;
  box-sizing: border-box;
  min-height: ${({ theme }) => fieldHeight(theme)};
  align-items: stretch;
  border-radius: ${({ theme }) => theme.shape.radius.md};
  outline: 1px solid transparent;
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};
  background-color: ${({ theme }) => theme.color.fieldBackground.toString()};
  color: ${({ theme }) => theme.color.textPrimary.toString()};
  transition: all var(--ui-normal) var(--ui-easing) 0s;
`;

const SelectboxButtonWrapper: React.ForwardRefRenderFunction<
  HTMLDivElement,
  SelectboxButtonWrapperProps
> = (props, ref) => {
  const { fullWidth, children, error, isOpen: _isOpen, ...nativeProps } = props;

  return (
    <Wrapper {...nativeProps} $fullWidth={Boolean(fullWidth)} $error={error} ref={ref}>
      {children}
    </Wrapper>
  );
};

export default React.forwardRef(SelectboxButtonWrapper);
