import { useUiMessages } from '../../UiMessagesProvider';
import React from 'react';
import styled from '../../ThemeProvider/styled';

import Button from '../../Button';
import { themePadding } from '../../ThemeProvider/tokens';

export type ConfirmBoxFooterProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /**
   * Dialog unique ID
   */
  readonly dialogID: string;

  /**
   * On confirmation event
   */
  readonly onRequestYes: React.MouseEventHandler<HTMLButtonElement>;

  /**
   * On close request
   */
  readonly onRequestClose: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;

  /**
   * Label of Dissmiss button
   * **Default**: `"Dismiss"`
   */
  readonly dismissButtonLabel?: React.ReactNode;

  /**
   * Label of Confirmation button
   * **Default**: `"Confirm"`
   */
  readonly confirmButtonLabel?: React.ReactNode;
};

const StyledConfirmBoxFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: ${({ theme }) => {
    const { y, x } = themePadding(theme, 'container');

    return `${y} ${x}`;
  }};

  & > button {
    border-radius: 0;
  }

  & > button:first-of-type {
    border-top-left-radius: 1em;
    border-bottom-left-radius: 1em;
  }

  & > button:last-child {
    border-top-right-radius: 1em;
    border-bottom-right-radius: 1em;
  }
`;

const ConfirmBoxFooter: React.ForwardRefRenderFunction<HTMLDivElement, ConfirmBoxFooterProps> = (
  props,
  ref,
) => {
  const messages = useUiMessages();
  const { onRequestClose, onRequestYes, dismissButtonLabel, confirmButtonLabel, ...nativeProps } =
    props;

  return (
    <StyledConfirmBoxFooter {...nativeProps} ref={ref}>
      <Button onClick={onRequestClose} tabIndex={2}>
        {typeof dismissButtonLabel === 'undefined' ? messages.dismiss : dismissButtonLabel}
      </Button>
      <Button color="primary" onClick={onRequestYes} tabIndex={1}>
        {typeof confirmButtonLabel === 'undefined' ? messages.confirm : confirmButtonLabel}
      </Button>
    </StyledConfirmBoxFooter>
  );
};

export default React.forwardRef(ConfirmBoxFooter);
