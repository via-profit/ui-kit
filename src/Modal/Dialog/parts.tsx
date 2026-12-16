import React from 'react';
import styled from '../../ThemeProvider/styled';
import Button, { ButtonProps } from '../../Button';

type Div = React.HTMLAttributes<HTMLDivElement>;
export type DialogHeaderProps = Omit<Div, 'title'> & {
  readonly dialogID: string;
  readonly titleID: string;
  readonly title?: React.ReactNode;
  readonly subtitle?: React.ReactNode;
  readonly icon?: React.ReactNode;
};
export type DialogBodyProps = Div & { readonly noPadding?: boolean };
export type DialogFooterProps = Div & { readonly actions?: React.ReactNode };
export type DialogCloseButtonProps = ButtonProps;
const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.padding.container.y} ${({ theme }) => theme.padding.container.x};
  flex: none;
`;
const Titles = styled.div`
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
`;
const Title = styled.div`
  ${({ theme }) => theme.typography.h3}
`;
const Subtitle = styled.div`
  color: ${({ theme }) => theme.color.textSecondary.toString()};
`;
export const DialogHeader = React.forwardRef<HTMLDivElement, DialogHeaderProps>(
  function DialogHeader(props, ref) {
    const { dialogID: _id, titleID, title, subtitle, icon, children, ...rest } = props;

    return (
      <Row {...rest} ref={ref}>
        {icon}
        <Titles>
          {title != null && <Title id={titleID}>{title}</Title>}
          {subtitle != null && <Subtitle>{subtitle}</Subtitle>}
        </Titles>
        {children}
      </Row>
    );
  },
);
const Content = styled.div<{ $bare?: boolean }>`
  min-height: 0;
  min-width: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: ${({ theme, $bare }) =>
    $bare ? '0' : theme.padding.container.y + ' ' + theme.padding.container.x};
`;
export const DialogBody = React.forwardRef<HTMLDivElement, DialogBodyProps>(
  function DialogBody(props, ref) {
    const { noPadding, ...rest } = props;

    return <Content {...rest} $bare={noPadding} ref={ref} />;
  },
);
const FooterRow = styled(Row)`
  flex-wrap: wrap;
  justify-content: flex-end;
`;
const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  margin-right: auto;
  gap: ${({ theme }) => theme.spacing.sm};
`;
export const DialogFooter = React.forwardRef<HTMLDivElement, DialogFooterProps>(
  function DialogFooter(props, ref) {
    const { actions, children, ...rest } = props;

    return (
      <FooterRow {...rest} ref={ref}>
        {actions != null && <Actions>{actions}</Actions>}
        {children}
      </FooterRow>
    );
  },
);
export const DialogCloseButton = React.forwardRef<HTMLButtonElement, DialogCloseButtonProps>(
  function DialogCloseButton(props, ref) {
    return <Button variant="plain" iconOnly {...props} ref={ref} />;
  },
);
