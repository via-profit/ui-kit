import { useUiMessages } from '../../UiMessagesProvider';
import React from 'react';
import styled from '../../ThemeProvider/styled';

import Button from '../../Button';
import { themePadding } from '../../ThemeProvider/tokens';

export type MessageBoxFooterProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /**
   * Dialog unique ID
   */
  readonly dialogID: string;

  /**
   * On close request
   */
  readonly onRequestClose: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;

  /**
   * Label of button
   * **Default**: `"OK"`
   */
  readonly okButtonLabel?: React.ReactNode;
};

const Footer = styled.div`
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

const MessageBoxFooter: React.ForwardRefRenderFunction<HTMLDivElement, MessageBoxFooterProps> = (
  props,
  ref,
) => {
  const messages = useUiMessages();
  const { onRequestClose, okButtonLabel, ...nativeProps } = props;

  return (
    <Footer {...nativeProps} ref={ref}>
      <Button onClick={onRequestClose}>
        {typeof okButtonLabel === 'undefined' ? messages.ok : okButtonLabel}
      </Button>
    </Footer>
  );
};

export default React.forwardRef(MessageBoxFooter);
