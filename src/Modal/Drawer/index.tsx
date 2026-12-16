import * as React from 'react';

import BaseModal, { BaseModalProps } from '../BaseModal';
import DrawerInner, { AnchorVariant, DrawerInnerProps } from './DrawerInner';
import Container, { DrawerContainerProps } from './DrawerContainer';
import Header, { DrawerHeaderProps } from './DrawerHeader';
import Content, { DrawerContentProps } from './DrawerContent';
import Footer, { DrawerFooterProps } from './DrawerFooter';
import Overlay, { ModalOverlayProps } from '../BaseModal/ModalOverlay';
import type { DialogSize } from '../Dialog';
import useDialogID from '../BaseModal/useDialogID';

export type DrawerSize = DialogSize;

export type { AnchorVariant, DrawerInnerProps } from './DrawerInner';

export interface DrawerProps extends Omit<BaseModalProps, 'overrides'> {
  /**
   * Drawer position\
   * \
   * **Varians:** `bottom` `right` `left` `top`\
   * **Default:** `bottom`
   */
  readonly anchor: AnchorVariant;
  readonly size?: DrawerSize;
  readonly 'aria-label'?: string;
  readonly 'aria-labelledby'?: string;
  /**
   * Drawer content
   */
  readonly children: React.ReactNode | React.ReactNode[];

  /**
   * Drawer header
   */
  readonly header?: React.ReactNode;

  /**
   * Drawer toolbar
   */
  readonly toolbar?: React.ReactNode | React.ReactNode[] | null;

  /**
   * Drawer footer
   */
  readonly footer?: React.ReactNode | React.ReactNode[] | null;

  /**
   * Display close button in the header
   */
  readonly showCloseButton?: boolean;

  /**
   * Accessible label of the close button (it contains only an icon)\
   * \
   * **Default**: `'Close'`
   */
  readonly closeButtonLabel?: string;

  /**
   * Close the drawer by a swipe towards its edge: down for `bottom`, left for `left` and so on.
   * A short swipe returns the drawer back. The content scrolls first, the drawer follows
   * the finger when the content is at its edge. A mouse drags the drawer by the handle\
   * \
   * **Default:** `false`
   */
  readonly swipeToClose?: boolean;

  /**
   * Overridable components map
   */
  readonly overrides?: DrawerOverrides;
}

export interface DrawerOverrides {
  /**
   * Inner drawer element
   */
  readonly Inner?: React.ComponentType<DrawerInnerProps & React.RefAttributes<HTMLDivElement>>;

  /**
   * Element container
   */
  readonly Container?: React.ComponentType<
    DrawerContainerProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Element ontent
   */
  readonly Content?: React.ComponentType<DrawerContentProps & React.RefAttributes<HTMLDivElement>>;

  /**
   * Element footer
   */
  readonly Footer?: React.ComponentType<DrawerFooterProps & React.RefAttributes<HTMLDivElement>>;

  /**
   * Element header
   */
  readonly Header?: React.ComponentType<DrawerHeaderProps & React.RefAttributes<HTMLDivElement>>;

  /**
   * Overlay element
   */
  readonly Overlay?: React.ComponentType<ModalOverlayProps & React.RefAttributes<HTMLDivElement>>;
}

const Drawer = React.forwardRef<HTMLDivElement, DrawerProps>(function Drawer(props, ref) {
  const {
    children,
    onRequestClose,
    showCloseButton,
    header,
    closeButtonLabel,
    anchor,
    size,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    toolbar,
    footer,
    overrides,
    swipeToClose,
    ...otherProps
  } = props;
  const hasFooter = React.useMemo(() => typeof footer !== 'undefined' && footer !== null, [footer]);
  const hasHeader = React.useMemo(
    () =>
      typeof header !== 'undefined' ||
      typeof toolbar !== 'undefined' ||
      typeof showCloseButton !== 'undefined',
    [showCloseButton, header, toolbar],
  );

  const dialogID = useDialogID('drawer');
  const hasTitle = typeof header !== 'undefined' && header !== null;
  const InnerComponent = overrides?.Inner || DrawerInner;

  const overridesMap = React.useMemo(
    () => ({
      Container: overrides?.Container || Container,
      Header: overrides?.Header || Header,
      Content: overrides?.Content || Content,
      Footer: overrides?.Footer || Footer,
      Overlay: overrides?.Overlay || Overlay,
    }),
    [overrides],
  );

  return (
    <>
      <BaseModal
        onRequestClose={onRequestClose}
        {...otherProps}
        overrides={{ Overlay: overridesMap.Overlay }}
        renderInner={inner => (
          <InnerComponent
            {...inner}
            ref={ref}
            anchor={anchor}
            size={size}
            dialogID={dialogID}
            swipeToClose={swipeToClose}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            aria-labelledby={
              labelledBy ?? (hasTitle && !ariaLabel ? dialogID + '-title' : undefined)
            }
          />
        )}
      >
        <overridesMap.Container size={size} anchor={anchor}>
          {hasHeader && (
            <overridesMap.Header
              anchor={anchor}
              size={size}
              toolbar={toolbar}
              showCloseButton={showCloseButton}
              closeButtonLabel={closeButtonLabel}
              dialogID={dialogID}
              header={header}
              onRequestClose={onRequestClose}
            >
              {toolbar}
            </overridesMap.Header>
          )}

          <overridesMap.Content size={size} anchor={anchor}>
            {children}
          </overridesMap.Content>
          {hasFooter && (
            <overridesMap.Footer size={size} anchor={anchor}>
              {footer}
            </overridesMap.Footer>
          )}
        </overridesMap.Container>
      </BaseModal>
    </>
  );
});

export default Drawer;

export { default as DrawerHeader } from './DrawerHeader';
export * from './DrawerHeader';

export { default as DrawerFooter } from './DrawerFooter';
export * from './DrawerFooter';

export { default as DrawerContent } from './DrawerContent';
export * from './DrawerContent';

export { default as DrawerContainer } from './DrawerContainer';
export * from './DrawerContainer';

export { default as DrawerInner } from './DrawerInner';

export { default as DrawerCloseIcon } from './DrawerCloseIcon';
