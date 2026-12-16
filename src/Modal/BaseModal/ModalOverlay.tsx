import React from 'react';
import styled from '../../ThemeProvider/styled';
import { motionStyles } from '../../ThemeProvider/tokens';

export interface ModalOverlayProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * The dialog will remain open as long as the value is true
   */
  readonly isOpen: boolean;

  /**
   * The function that will be called to close the dialog
   */
  readonly onRequestClose: (event: React.MouseEvent<HTMLDivElement>) => void;

  /**
   * Should the dialog close when overlay mouse click
   */
  readonly closeOnOverlayClick: boolean;
}

type StyledProps = {
  readonly $isOpen: boolean;
};

const StyledModalOverlay = styled.div<StyledProps>`
  ${motionStyles}
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};
  background-color: ${({ theme }) => theme.color.overlay.toRgbString()};
  opacity: ${({ $isOpen }) => ($isOpen ? 1 : 0)};
  transition: opacity var(--ui-fast) var(--ui-easing);
`;

const ModalOverlay: React.ForwardRefRenderFunction<HTMLDivElement, ModalOverlayProps> = (
  props,
  ref,
) => {
  const { isOpen, onRequestClose, closeOnOverlayClick, ...restProps } = props;

  return (
    <StyledModalOverlay
      {...restProps}
      ref={ref}
      $isOpen={isOpen}
      onClick={closeOnOverlayClick ? onRequestClose : undefined}
    />
  );
};

export default React.forwardRef(ModalOverlay);
