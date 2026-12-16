import React from 'react';
import Container from '../TextField/TextFieldContainer';
import Label from '../TextField/TextFieldLabel';
import Asterisk from '../TextField/TextFieldLabelAsterisk';
import ErrorText from '../TextField/TextFieldErrorText';
import {
  useFormField,
  FormFieldHint,
  FieldOptions,
  FieldControlProps,
  mergeDescriptions,
} from './control';

export * from './control';
export {
  Container as FormFieldContainer,
  Label as FormFieldLabel,
  Asterisk as FormFieldAsterisk,
  ErrorText as FormFieldErrorText,
};
type Slot<T extends React.ElementType> = React.ComponentType<React.ComponentPropsWithRef<T>>;
export interface FormFieldOverrides {
  readonly Container?: Slot<typeof Container>;
  readonly Label?: Slot<typeof Label>;
  readonly Asterisk?: Slot<typeof Asterisk>;
  readonly Hint?: Slot<typeof FormFieldHint>;
  readonly ErrorText?: Slot<typeof ErrorText>;
}
export type FormFieldProps = FieldOptions &
  Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
    readonly label?: React.ReactNode;
    readonly requiredAsterisk?: React.ReactNode;
    readonly fullWidth?: boolean;
    readonly children: React.ReactNode | ((props: FieldControlProps) => React.ReactNode);
    readonly overrides?: FormFieldOverrides;
  };
/** id and aria-describedby belong to the control. Use a render function for composite children. */
const FormField = React.forwardRef<HTMLDivElement, FormFieldProps>(function FormField(props, ref) {
  const {
    id,
    label,
    hint,
    requiredAsterisk,
    required,
    disabled,
    error,
    errorText,
    children,
    overrides = {},
    fullWidth,
    'aria-describedby': external,
    ...native
  } = props;
  const {
    Container: Root = Container,
    Label: Caption = Label,
    Asterisk: Mark = Asterisk,
    Hint = FormFieldHint,
    ErrorText: Message = ErrorText,
  } = overrides;
  const child =
    React.isValidElement<FieldControlProps>(children) && children.type !== React.Fragment
      ? children
      : null;
  const { control, hasHint, hintID, errorTextID } = useFormField({
    id: id ?? child?.props.id,
    hint,
    error,
    errorText,
    disabled: disabled ?? child?.props.disabled,
    required,
    'aria-describedby': mergeDescriptions(external, child?.props['aria-describedby']),
  });
  const bound = {
    ...control,
    'aria-required': control['aria-required'] ?? child?.props['aria-required'],
    'aria-invalid': control['aria-invalid'] ?? child?.props['aria-invalid'],
  };

  return (
    <Root {...native} fullWidth={fullWidth} ref={ref} error={error}>
      {label != null && (
        <Caption htmlFor={control.id} error={error}>
          {label}
          {requiredAsterisk != null && requiredAsterisk !== false && (
            <Mark aria-hidden>{requiredAsterisk === true ? '*' : requiredAsterisk}</Mark>
          )}
        </Caption>
      )}
      {typeof children === 'function'
        ? children(bound)
        : child
          ? React.cloneElement(child, bound)
          : children}
      {hasHint && <Hint id={hintID}>{hint}</Hint>}
      <Message error={error} id={errorTextID}>
        {errorText}
      </Message>
    </Root>
  );
});
export default FormField;
