import React from 'react';

import { useContext } from './context';
import Overlay, { ModalOverlayProps } from './ModalOverlay';
import Inner, { ModalInnerProps } from './ModalInner';
import InnerContainer, { ModalInnerContainerProps } from './ModalInnerContainer';

interface RenderModalProps {
  readonly renderInner?: (props: ModalInnerProps) => React.ReactNode;
  readonly children: React.ReactNode | readonly React.ReactNode[];
  readonly overrides: {
    readonly Overlay?: React.ComponentType<ModalOverlayProps & React.RefAttributes<HTMLDivElement>>;
    readonly Inner?: React.ComponentType<ModalInnerProps & React.RefAttributes<HTMLDivElement>>;
    readonly InnerContainer?: React.ComponentType<
      ModalInnerContainerProps & React.RefAttributes<HTMLDivElement>
    >;
  };
}

const RenderModal: React.FC<RenderModalProps> = props => {
  const { children, overrides, renderInner, ...restProps } = props;
  const { state } = useContext();
  const { isOpen, closeOnOverlayClick, onRequestClose } = state;

  const overridesMap = React.useMemo(
    () => ({
      Overlay: overrides?.Overlay || Overlay,
      Inner: overrides?.Inner || Inner,
      InnerContainer: overrides?.InnerContainer || InnerContainer,
    }),
    [overrides],
  );

  return (
    <>
      {React.useMemo(
        () => (
          <overridesMap.Overlay
            {...restProps}
            isOpen={isOpen}
            closeOnOverlayClick={closeOnOverlayClick}
            onRequestClose={onRequestClose}
          />
        ),
        [overridesMap, isOpen, closeOnOverlayClick, onRequestClose, restProps],
      )}
      {React.useMemo(
        () => (
          <overridesMap.InnerContainer isOpen={isOpen} onRequestClose={onRequestClose}>
            {renderInner ? (
              renderInner({ children, isOpen, onRequestClose })
            ) : (
              <overridesMap.Inner isOpen={isOpen} onRequestClose={onRequestClose}>
                {children}
              </overridesMap.Inner>
            )}
          </overridesMap.InnerContainer>
        ),
        [children, isOpen, overridesMap, onRequestClose, renderInner],
      )}
    </>
  );
};

export default RenderModal;
