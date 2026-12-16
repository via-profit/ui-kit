import React from 'react';
import ReactDOM from 'react-dom';

import { ContextProvider, defaultState, PORTAL_ID } from './context';
import Overlay, { ModalOverlayProps } from './ModalOverlay';
import Inner, { ModalInnerProps } from './ModalInner';
import InnerContainer, { ModalInnerContainerProps } from './ModalInnerContainer';
import ModalWrapper from './ModalWrapper';
import RenderModal from './RenderModal';
import { useTheme } from '../../ThemeProvider/useTheme';
import NoSSR from '../../NoSSR';

export interface BaseModalProps {
  /**
   * The dialog will remain open as long as the value is true
   */
  readonly isOpen: boolean;

  /**
   * The function that will be called to close the dialog
   */
  readonly onRequestClose: (event: React.MouseEvent<HTMLElement> | KeyboardEvent) => void;

  /**
   * Dialog content
   */
  readonly children: React.ReactNode;
  /**
   * Timeout (in `milliseconds`), after which the dialog box will be unmounted.\
   * Correct if the value is equal to the length of the transition time\
   * \
   * **Default:** `240`
   */
  readonly destroyTimeout?: number;

  /**
   * Should the dialog close when `escape` key press\
   * \
   * **Default**: `true`
   */
  readonly closeOnEscape?: boolean;

  /**
   * Should the dialog close when overlay mouse click\
   * \
   * **Default**: `true`
   */
  readonly closeOnOverlayClick?: boolean;

  /**
   * should the modal component grab focus when opening and return it back when closing?\
   * **Default:** `true`
   */
  readonly autofocus?: boolean;

  /**
   * Overridable components map
   */
  readonly overrides?: BaseModalOverrides;
}

export interface BaseModalOverrides {
  readonly Overlay?: React.ComponentType<ModalOverlayProps & React.RefAttributes<HTMLDivElement>>;
  readonly Inner?: React.ComponentType<ModalInnerProps & React.RefAttributes<HTMLDivElement>>;
  readonly InnerContainer?: React.ComponentType<
    ModalInnerContainerProps & React.RefAttributes<HTMLDivElement>
  >;
}

const BaseModal: React.FC<
  BaseModalProps & Pick<React.ComponentProps<typeof RenderModal>, 'renderInner'>
> = props => {
  const { motion } = useTheme();
  const {
    isOpen,
    renderInner,
    children,
    overrides,
    autofocus = true,
    closeOnOverlayClick = defaultState.closeOnOverlayClick,
    closeOnEscape = defaultState.closeOnEscape,
    destroyTimeout = motion.slow,
    onRequestClose,
  } = props;
  const [domLoaded, setDomLoaded] = React.useState(false);

  const overridesMap = React.useMemo(
    () => ({
      Overlay: overrides?.Overlay || Overlay,
      Inner: overrides?.Inner || Inner,
      InnerContainer: overrides?.InnerContainer || InnerContainer,
    }),
    [overrides],
  );

  React.useEffect(() => {
    /**
     * Client render detection
     */
    setDomLoaded(true);
  }, []);

  const portalEl = React.useMemo(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const node = window.document.body.querySelector(`#${PORTAL_ID}`);
    if (node) {
      return node;
    }

    const newNode = window.document.createElement('div');
    newNode.setAttribute('id', PORTAL_ID);

    window.document.body.appendChild(newNode);

    return newNode;
  }, []);

  return (
    <NoSSR>
      {domLoaded &&
        portalEl &&
        ReactDOM.createPortal(
          <ContextProvider
            initialState={{
              isOpen,
              destroyTimeout,
              closeOnEscape,
              closeOnOverlayClick,
              onRequestClose,
            }}
          >
            <ModalWrapper isOpen={isOpen} autofocus={autofocus} destroyTimeout={destroyTimeout}>
              <RenderModal renderInner={renderInner} overrides={overridesMap}>
                {children}
              </RenderModal>
            </ModalWrapper>
          </ContextProvider>,
          portalEl,
          PORTAL_ID,
        )}
    </NoSSR>
  );
};

export default BaseModal;

export { default as ModalInner } from './ModalInner';
export * from './ModalInner';

export { default as ModalInnerContainer } from './ModalInnerContainer';
export * from './ModalInnerContainer';

export { default as ModalOverlay } from './ModalOverlay';
export * from './ModalOverlay';
