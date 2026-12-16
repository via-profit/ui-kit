import { useUiMessages } from '../../UiMessagesProvider';
import type { DrawerSize } from './index';
import React from 'react';
import styled from '../../ThemeProvider/styled';

import Span from '../../Typography/Span';
import DrawerCloseIcon from './DrawerCloseIcon';
import Button from '../../Button';
import { themePadding } from '../../ThemeProvider/tokens';

export type DrawerHeaderProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> & {
  /**
   * Drawer header
   */

  readonly header?: React.ReactNode;
  readonly toolbar?: React.ReactNode;
  readonly size?: DrawerSize;
  readonly anchor?: import('./DrawerInner').AnchorVariant;

  /**
   * Display close button in the header
   */
  readonly showCloseButton?: boolean;

  /**
   * Accessible label of the close button\
   * \
   * **Default**: `'Close'`
   */
  readonly closeButtonLabel?: string;

  /**
   * Drawer unique ID, the title gets the `${dialogID}-title` id for `aria-labelledby`
   */
  readonly dialogID?: string;

  /**
   * On close request
   */
  readonly onRequestClose?: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

const StyledDrawerHeader = styled.div`
  padding: ${({ theme }) => {
    const { y, x } = themePadding(theme, 'container');

    return `${y} ${x}`;
  }};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const DrawerTitle = styled(Span)`
  font-size: 1.3em;
  font-weight: 600;
  margin-right: 1em;
`;

const DrawerToolbar = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
`;

const StyledDrawerCloseButton = styled(Button)<{ $withToolbar: boolean }>`
  margin-left: ${props => (props.$withToolbar ? '1em' : 0)};
  color: ${props => props.theme.color.textPrimary.toString()};
  background: none;
  width: auto;
  height: auto;
  padding: 0.6em;
  font-size: 1em;
  border-radius: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
`;

const DrawerHeader: React.ForwardRefRenderFunction<HTMLDivElement, DrawerHeaderProps> = (
  props,
  ref,
) => {
  const messages = useUiMessages();
  const {
    header,
    anchor: _anchor,
    size: _size,
    toolbar: _toolbar,
    children,
    showCloseButton,
    closeButtonLabel = messages.close,
    dialogID,
    onRequestClose,
    ...nativeProps
  } = props;

  return (
    <StyledDrawerHeader {...nativeProps} ref={ref}>
      {typeof header !== 'undefined' && (
        <DrawerTitle id={dialogID ? `${dialogID}-title` : undefined}>{header}</DrawerTitle>
      )}
      {typeof children !== 'undefined' && <DrawerToolbar>{children}</DrawerToolbar>}
      {typeof onRequestClose === 'function' && showCloseButton && (
        <StyledDrawerCloseButton
          type="button"
          // `toolbar` was resolved to the global window.toolbar here, so the gap was always shown
          $withToolbar={typeof children !== 'undefined' && children !== null}
          aria-label={closeButtonLabel}
          onClick={onRequestClose}
        >
          <DrawerCloseIcon />
        </StyledDrawerCloseButton>
      )}
    </StyledDrawerHeader>
  );
};

export default React.forwardRef(DrawerHeader);
