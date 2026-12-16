import React from 'react';
import styled from '@emotion/styled';
import Modal from '@via-profit/ui-kit/Modal';
import Button from '@via-profit/ui-kit/Button';
import H3 from '@via-profit/ui-kit/Typography/H3';
import Paragraph from '@via-profit/ui-kit/Typography/Paragraph';
import { FormattedMessage, useIntl } from 'react-intl';

const DrawerBody = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1em;
  max-width: 22em;
  padding: 0 1em 1em;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.5em;
`;

/**
 * The windows are opened one after another: a drawer, a dialog from the drawer,
 * and a confirmation from the dialog
 */
const ExampleModalNested: React.FC = () => {
  const intl = useIntl();
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);

  const closeAll = () => {
    setIsConfirmOpen(false);
    setIsDialogOpen(false);
    setIsDrawerOpen(false);
  };

  return (
    <>
      <Button onClick={() => setIsDrawerOpen(true)}>
        <FormattedMessage defaultMessage="Открыть панель" />
      </Button>

      <Modal
        variant="drawer"
        anchor="right"
        isOpen={isDrawerOpen}
        header={<FormattedMessage defaultMessage="Боковая панель" />}
        showCloseButton
        onRequestClose={() => setIsDrawerOpen(false)}
      >
        <DrawerBody>
          <Paragraph>
            <FormattedMessage defaultMessage="Панель открывается первой. Из неё откроем диалог, а из диалога — подтверждение." />
          </Paragraph>
          <Button onClick={() => setIsDialogOpen(true)}>
            <FormattedMessage defaultMessage="Открыть диалог" />
          </Button>
        </DrawerBody>
      </Modal>

      <Modal variant="dialog" isOpen={isDialogOpen} onRequestClose={() => setIsDialogOpen(false)}>
        <DrawerBody>
          <H3>
            <FormattedMessage defaultMessage="Диалог поверх панели" />
          </H3>
          <Paragraph>
            <FormattedMessage defaultMessage="Клавиша Esc или клик по фону закрывает только этот диалог — боковая панель остаётся открытой." />
          </Paragraph>
          <Actions>
            <Button color="primary" onClick={() => setIsConfirmOpen(true)}>
              <FormattedMessage defaultMessage="Открыть подтверждение" />
            </Button>
          </Actions>
        </DrawerBody>
      </Modal>

      <Modal
        variant="confirm-box"
        isOpen={isConfirmOpen}
        header={intl.formatMessage({ defaultMessage: 'Закрыть все окна?' })}
        confirmButtonLabel={<FormattedMessage defaultMessage="Закрыть всё" />}
        dismissButtonLabel={<FormattedMessage defaultMessage="Назад" />}
        onRequestYes={closeAll}
        onRequestClose={() => setIsConfirmOpen(false)}
      >
        <FormattedMessage defaultMessage="Подтверждение открыто поверх диалога и боковой панели. Кнопка «Закрыть всё» закроет три окна сразу." />
      </Modal>
    </>
  );
};

export default ExampleModalNested;
