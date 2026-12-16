import type { DialogSize } from './index';
import React from 'react';
import styled from '../../ThemeProvider/styled';

import BaseModalInner, { ModalInnerProps } from '../BaseModal/ModalInner';
import { themePadding } from '../../ThemeProvider/tokens';

export type DialogInnerProps = ModalInnerProps &
  React.RefAttributes<HTMLDivElement> & {
    /**
     * Dialog unique ID
     */
    readonly dialogID: string;
    readonly titleID?: string;
    readonly size?: DialogSize;
    readonly noPadding?: boolean;
    readonly structured?: boolean;
  };

const StyledDialogInner = styled(BaseModalInner)<{
  $structured?: boolean;
  $size?: DialogSize;
  $bare?: boolean;
}>`
  box-sizing: border-box;
  ${({ $structured }) =>
    $structured && {
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      maxHeight: 'calc(100% - 2em)',
      maxWidth: 'calc(100% - 2em)',
    }}
  ${({ theme, $size }) =>
    $size && {
      width: {
        small: theme.sizes.popup,
        medium: theme.sizes.measureNarrow,
        large: theme.sizes.measure,
        full: '100%',
      }[$size],
      maxWidth: 'calc(100% - 2em)',
    }}
 padding: ${({ theme, $structured, $bare }) => {
    if ($structured || $bare) return '0';
    const { y, x } = themePadding(theme, 'container');

    return `${y} ${x}`;
  }};
`;

const DialogInner: React.ForwardRefRenderFunction<HTMLDivElement, DialogInnerProps> = (
  props,
  ref,
) => {
  const {
    children,
    dialogID,
    titleID: _titleID,
    noPadding,
    structured,
    size,
    ...restProps
  } = props;

  return (
    <StyledDialogInner
      role="dialog"
      $structured={structured}
      $size={size}
      $bare={noPadding}
      aria-modal="true"
      id={`${dialogID}-description`}
      {...restProps}
      ref={ref}
    >
      {children}
    </StyledDialogInner>
  );
};

export default React.forwardRef(DialogInner);
