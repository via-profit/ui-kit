import React from 'react';
import Accordion, { AccordionOverrides } from '../Accordion';
import Surface, { SurfaceOverrides } from '../Surface';
import useOpenState, { OpenStateProps } from '../utils/useOpenState';
import styled from '../ThemeProvider/styled';
import { mergeDescriptions } from '../FormField/control';

export const FormSectionTitle = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: ${({ theme }) => theme.spacing.xs};
`;
export const FormSectionDescription = styled.span`
  color: ${({ theme }) => theme.color.textSecondary.toString()};
  ${({ theme }) => theme.typography.span}
`;
export const FormSectionError = styled.div`
  color: ${({ theme }) => theme.color.error.toString()};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;
export const FormSectionActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-wrap: wrap;
  justify-content: flex-end;
`;
type Slot<T extends React.ElementType> = React.ComponentType<React.ComponentPropsWithRef<T>>;
export interface FormSectionOverrides {
  readonly Title?: Slot<typeof FormSectionTitle>;
  readonly Description?: Slot<typeof FormSectionDescription>;
  readonly ErrorText?: Slot<typeof FormSectionError>;
  readonly Actions?: Slot<typeof FormSectionActions>;
  readonly Accordion?: AccordionOverrides;
  readonly Surface?: SurfaceOverrides;
}
export interface FormSectionProps extends React.HTMLAttributes<HTMLDivElement>, OpenStateProps {
  readonly header?: React.ReactNode;
  readonly subheader?: React.ReactNode;
  readonly summary?: React.ReactNode;
  readonly actions?: React.ReactNode;
  readonly collapsible?: boolean;
  readonly invalid?: boolean;
  readonly errorText?: React.ReactNode;
  readonly overrides?: FormSectionOverrides;
}
/** An invalid group remains expanded. The owning form can focus the first invalid input. */
const FormSection = React.forwardRef<HTMLDivElement, FormSectionProps>(
  function FormSection(props, ref) {
    const {
      header,
      subheader,
      summary,
      actions,
      collapsible,
      invalid,
      errorText,
      children,
      isOpen,
      defaultOpen = true,
      onOpenChange,
      overrides = {},
      ...native
    } = props;
    const [open, request] = useOpenState({ isOpen, defaultOpen, onOpenChange });
    const {
      Title = FormSectionTitle,
      Description = FormSectionDescription,
      ErrorText = FormSectionError,
      Actions = FormSectionActions,
    } = overrides;
    const expanded = open || !!invalid;
    const errorID = React.useId();
    const showError = invalid && errorText != null;
    const content = (
      <>
        {showError && (
          <ErrorText role="alert" id={errorID}>
            {errorText}
          </ErrorText>
        )}
        {children}
      </>
    );
    const footer = actions != null ? <Actions>{actions}</Actions> : undefined;
    const group = {
      role: 'group',
      'aria-invalid': invalid || undefined,
      ...native,
      'aria-describedby': mergeDescriptions(
        native['aria-describedby'],
        showError ? errorID : undefined,
      ),
    };
    if (collapsible && header != null) {
      const description = !expanded && summary != null ? summary : subheader;

      return (
        <Accordion
          {...group}
          ref={ref}
          overrides={overrides.Accordion}
          header={
            <Title>
              {header}
              {description != null && <Description>{description}</Description>}
            </Title>
          }
          isOpen={expanded}
          onOpen={next => {
            if (!invalid) request(next);
          }}
          actions={footer}
        >
          {content}
        </Accordion>
      );
    }

    return (
      <Surface
        {...group}
        ref={ref}
        overrides={overrides.Surface}
        header={header != null ? <Title>{header}</Title> : undefined}
        subheader={subheader != null ? <Description>{subheader}</Description> : undefined}
        footer={footer}
      >
        {content}
      </Surface>
    );
  },
);
export default FormSection;
