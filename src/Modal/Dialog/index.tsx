import { useUiMessages } from '../../UiMessagesProvider';
import React from 'react';
import BaseModal, { BaseModalProps, BaseModalOverrides } from '../BaseModal';
import useDialogID from '../BaseModal/useDialogID';
import DialogInner, { DialogInnerProps } from './DialogInner';
import {
  DialogBody,
  DialogHeader,
  DialogCloseButton,
  DialogFooter,
  DialogHeaderProps,
  DialogBodyProps,
  DialogFooterProps,
  DialogCloseButtonProps,
} from './parts';
import CloseIcon from '../Drawer/DrawerCloseIcon';

export { DialogInner };
export type { DialogInnerProps };
export * from './parts';
export type DialogSize = 'small' | 'medium' | 'large' | 'full';
type Part<P, E = HTMLDivElement> = React.ComponentType<P & React.RefAttributes<E>>;
export interface DialogOverrides extends Omit<BaseModalOverrides, 'Inner'> {
  readonly Inner?: Part<DialogInnerProps>;
  readonly Header?: Part<DialogHeaderProps>;
  readonly Body?: Part<DialogBodyProps>;
  readonly Footer?: Part<DialogFooterProps>;
  readonly CloseButton?: Part<DialogCloseButtonProps, HTMLButtonElement>;
}
export interface DialogProps
  extends Omit<BaseModalProps, 'children' | 'overrides'>,
    React.AriaAttributes {
  readonly children?: React.ReactNode;
  readonly title?: React.ReactNode;
  readonly subtitle?: React.ReactNode;
  readonly icon?: React.ReactNode;
  readonly footer?: React.ReactNode;
  readonly actions?: React.ReactNode;
  readonly size?: DialogSize;
  readonly showCloseButton?: boolean;
  readonly closeButtonLabel?: string;
  readonly noPadding?: boolean;
  readonly id?: string;
  readonly className?: string;
  readonly style?: React.CSSProperties;
  readonly overrides?: DialogOverrides;
}
/** Pass a title or aria-label/aria-labelledby. Custom parts should forward native props and ref. */
const Dialog = React.forwardRef<HTMLDivElement, DialogProps>(function Dialog(props, ref) {
  const messages = useUiMessages();
  const {
    children,
    title,
    subtitle,
    icon,
    footer,
    actions,
    size,
    showCloseButton,
    closeButtonLabel = messages.close,
    noPadding,
    overrides = {},
    isOpen,
    onRequestClose,
    closeOnEscape,
    closeOnOverlayClick,
    destroyTimeout,
    autofocus,
    ...native
  } = props;
  const dialogID = useDialogID('dialog');
  const titleID = dialogID + '-title';
  const {
    Inner = DialogInner,
    Header = DialogHeader,
    Body = DialogBody,
    Footer = DialogFooter,
    CloseButton = DialogCloseButton,
    ...base
  } = overrides;
  const hasFooter = footer != null || actions != null;
  const structured =
    title != null || subtitle != null || icon != null || hasFooter || !!showCloseButton;
  const labelledBy =
    native['aria-labelledby'] ?? (title != null && !native['aria-label'] ? titleID : undefined);

  return (
    <BaseModal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      closeOnEscape={closeOnEscape}
      closeOnOverlayClick={closeOnOverlayClick}
      destroyTimeout={destroyTimeout}
      autofocus={autofocus}
      overrides={base}
      renderInner={inner => (
        <Inner
          {...inner}
          {...native}
          ref={ref}
          dialogID={dialogID}
          titleID={titleID}
          structured={structured}
          size={size}
          noPadding={noPadding}
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
        />
      )}
    >
      {structured ? (
        <>
          {(title != null || subtitle != null || icon != null || showCloseButton !== false) && (
            <Header
              dialogID={dialogID}
              titleID={titleID}
              title={title}
              subtitle={subtitle}
              icon={icon}
              aria-labelledby={labelledBy}
              aria-label={native['aria-label']}
            >
              {showCloseButton !== false && (
                <CloseButton type="button" aria-label={closeButtonLabel} onClick={onRequestClose}>
                  <CloseIcon />
                </CloseButton>
              )}
            </Header>
          )}
          <Body noPadding={noPadding}>{children}</Body>
          {hasFooter && <Footer actions={actions}>{footer}</Footer>}
        </>
      ) : (
        children
      )}
    </BaseModal>
  );
});
export default Dialog;
