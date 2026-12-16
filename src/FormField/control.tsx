import React from 'react';
import styled from '../ThemeProvider/styled';

export type FormFieldHintProps = React.HTMLAttributes<HTMLDivElement>;
export const FormFieldHint = styled.div`
  color: ${({ theme }) => theme.color.textSecondary.toString()};
  margin-inline-start: 0.5em;
  font-size: 0.8em;
  overflow-wrap: anywhere;
`;
export interface FieldOptions {
  readonly id?: string;
  readonly hint?: React.ReactNode;
  readonly error?: boolean;
  readonly errorText?: React.ReactNode;
  readonly disabled?: boolean;
  readonly required?: boolean;
  readonly 'aria-describedby'?: string;
}
export interface FieldControlProps extends React.AriaAttributes {
  readonly id: string;
  readonly disabled?: boolean;
}
export const mergeDescriptions = (...values: (string | undefined)[]) =>
  Array.from(new Set(values.join(' ').split(/\s+/).filter(Boolean))).join(' ') || undefined;
export function useFormField(options: FieldOptions) {
  const generated = React.useId();
  const {
    id = generated,
    error,
    errorText,
    hint,
    disabled,
    required,
    'aria-describedby': external,
  } = options;
  const hintID = id + '-hint';
  const errorTextID = id + '-error';
  const hasHint = hint != null && typeof hint !== 'boolean';
  const describedBy = mergeDescriptions(
    external,
    hasHint ? hintID : undefined,
    error && errorText != null && typeof errorText !== 'boolean' ? errorTextID : undefined,
  );
  const control: FieldControlProps = {
    id,
    disabled,
    'aria-required': required || undefined,
    'aria-invalid': error || undefined,
    'aria-describedby': describedBy,
  };

  return { inputID: id, hintID, errorTextID, hasHint, describedBy, control };
}
