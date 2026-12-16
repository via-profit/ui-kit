import React from 'react';
import styled from '../../ThemeProvider/styled';
import { css } from '@emotion/react';
import { motionStyles, elevation } from '../../ThemeProvider/tokens';

export interface ModalInnerProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * The dialog will remain open as long as the value is true
   */
  readonly isOpen: boolean;

  /**
   * The function that will be called to close the dialog
   */
  readonly onRequestClose: (event: React.MouseEvent<HTMLElement> | KeyboardEvent) => void;
}

type StyledProps = {
  readonly $isOpen: boolean;
};

const StyledModalInner = styled.div<StyledProps>`
  ${motionStyles}
  opacity: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};
  outline: none;
  pointer-events: all;
  position: relative;
  background-color: ${({ theme }) => theme.color.surface.toString()};
  /* the themes made before the modal level keep the popup shadow for the windows */
  box-shadow: ${({ theme }) => elevation(theme, 'modal', theme.elevation.popup)};
  border-radius: ${({ theme }) => theme.shape.radius.md};
  margin-top: 2em;
  transition:
    opacity var(--ui-fast) var(--ui-easing),
    margin-top var(--ui-slow) var(--ui-easing);
  ${({ $isOpen }) =>
    $isOpen &&
    css`
      margin-top: 0;
      opacity: 1;
      transition:
        opacity var(--ui-fast) var(--ui-easing),
        margin-top var(--ui-slow) var(--ui-easing);
    `}
`;

const ModalInner: React.ForwardRefRenderFunction<HTMLDivElement, ModalInnerProps> = (
  props,
  ref,
) => {
  const { children, isOpen, onRequestClose, ...restProps } = props;

  return (
    <StyledModalInner {...restProps} $isOpen={isOpen} ref={ref}>
      {children}
    </StyledModalInner>
  );
};

export default React.forwardRef(ModalInner);
