import { useFormField, FormFieldHint, type FormFieldHintProps } from '../FormField/control';
import * as React from 'react';

import Container, { TextFieldContainerProps } from '../TextField/TextFieldContainer';
import Label, { TextFieldLabelProps } from '../TextField/TextFieldLabel';
import Asterisk, { TextFieldLabelAsteriskProps } from '../TextField/TextFieldLabelAsterisk';
import InputWrapper, { TextFieldInputWrapperProps } from '../TextField/TextFieldInputWrapper';
import Input, { TextAreaInputProps } from '../TextArea/TextAreaInput';
import ErrorText, { TextFieldErrorTextProps } from '../TextField/TextFieldErrorText';
import IconWrapper, { TextAreaIconWrapperProps } from './TextAreaIconWrapper';

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /**
   * If true then `errorText` value will be displayed under the TextField element
   */
  readonly error?: boolean;

  /**
   * If is true then the asterisk will be displayed in label\
   * If is ReactNode then ReactNode will be displayed in label
   */
  readonly requiredAsterisk?: boolean | React.ReactNode;

  /**
   * Text or ReactNode to show in error element\
   * Will be displayed only if the `error` property is true
   */
  readonly hint?: React.ReactNode;
  readonly errorText?: React.ReactNode;

  /**
   * If true then TextField will be filled in full width on horizontal
   */
  readonly fullWidth?: boolean;

  /**
   * Native <input> element reference
   */
  readonly inputRef?:
    | React.MutableRefObject<HTMLTextAreaElement | null>
    | React.RefCallback<HTMLTextAreaElement | null>;

  /**
   * Field label text or element
   */
  readonly label?: React.ReactNode;

  /**
   * End icon component
   */
  readonly endIcon?: React.ReactElement;

  /**
   * Start icon component
   */
  readonly startIcon?: React.ReactElement;

  /**
   * Overridable components map
   */
  readonly overrides?: TextAreaOverrides;
}

export interface TextAreaOverrides {
  /**
   * Native `input` component
   */
  readonly Input?: React.ComponentType<
    TextAreaInputProps & React.RefAttributes<HTMLTextAreaElement>
  >;

  /**
   * Component for display error text
   */
  readonly Hint?: React.ComponentType<FormFieldHintProps & React.RefAttributes<HTMLDivElement>>;
  readonly ErrorText?: React.ComponentType<
    TextFieldErrorTextProps & React.RefAttributes<HTMLDivElement>
  >;

  /**
   * Icons wrapper component
   */
  readonly IconWrapper?: React.ComponentType<
    TextAreaIconWrapperProps & React.RefAttributes<HTMLDivElement>
  >;

  /**
   * input field wrapper component
   */
  readonly InputWrapper?: React.ComponentType<
    TextFieldInputWrapperProps & React.RefAttributes<HTMLDivElement>
  >;

  /**
   * label component
   */
  readonly Label?: React.ComponentType<TextFieldLabelProps & React.RefAttributes<HTMLLabelElement>>;

  /**
   * label asterisk component
   */
  readonly Asterisk?: React.ComponentType<
    TextFieldLabelAsteriskProps & React.RefAttributes<HTMLSpanElement>
  >;

  /**
   * label component
   */
  readonly Container?: React.ComponentType<
    TextFieldContainerProps & React.RefAttributes<HTMLDivElement>
  >;
}

const TextArea: React.ForwardRefRenderFunction<HTMLDivElement, TextAreaProps> = (props, ref) => {
  const {
    error,
    fullWidth,
    inputRef,
    label,
    id,
    errorText,
    hint,
    className,
    style,
    endIcon,
    startIcon,
    requiredAsterisk,
    overrides,
    onChange,
    onFocus,
    onBlur,
    ...nativeInputProps
  } = props;

  const [focused, setFocused] = React.useState(false);
  // useId is stable between server and client renders
  const { inputID, hintID, errorTextID, hasHint, describedBy } = useFormField({
    id,
    hint,
    error,
    errorText,
    'aria-describedby': nativeInputProps['aria-describedby'],
  });
  const Hint = overrides?.Hint ?? FormFieldHint;

  const inputChange: React.ChangeEventHandler<HTMLTextAreaElement> = React.useCallback(
    event => {
      if (onChange) {
        onChange(event);
      }
    },
    [onChange],
  );

  const inputFocus: React.FocusEventHandler<HTMLTextAreaElement> = React.useCallback(
    event => {
      setFocused(true);
      if (typeof onFocus === 'function') {
        onFocus(event);
      }
    },
    [onFocus],
  );

  const inputBlur: React.FocusEventHandler<HTMLTextAreaElement> = React.useCallback(
    event => {
      setFocused(false);
      if (typeof onBlur === 'function') {
        onBlur(event);
      }
    },
    [onBlur],
  );

  const hasStartIcon = React.useMemo(
    () => typeof startIcon !== 'undefined' && startIcon !== null,
    [startIcon],
  );
  const hasEndIcon = React.useMemo(
    () => typeof endIcon !== 'undefined' && endIcon !== null,
    [endIcon],
  );

  const overridesMap = React.useMemo(
    () => ({
      Label: overrides?.Label || Label,
      Input: overrides?.Input || Input,
      Asterisk: overrides?.Asterisk || Asterisk,
      Container: overrides?.Container || Container,
      ErrorText: overrides?.ErrorText || ErrorText,
      IconWrapper: overrides?.IconWrapper || IconWrapper,
      InputWrapper: overrides?.InputWrapper || InputWrapper,
    }),
    [overrides],
  );

  return (
    <overridesMap.Container
      ref={ref}
      fullWidth={fullWidth}
      className={className}
      style={style}
      focused={focused}
    >
      {typeof label !== 'undefined' && label !== null && (
        <overridesMap.Label htmlFor={inputID} error={error}>
          {label}
          {typeof requiredAsterisk !== 'undefined' &&
            requiredAsterisk !== null &&
            requiredAsterisk !== false && (
              <overridesMap.Asterisk>
                {typeof requiredAsterisk === 'boolean' ? '*' : requiredAsterisk}
              </overridesMap.Asterisk>
            )}
        </overridesMap.Label>
      )}

      <overridesMap.InputWrapper
        error={error}
        focused={focused}
        fullWidth={fullWidth}
        disabled={nativeInputProps.disabled}
      >
        {hasStartIcon && (
          <overridesMap.IconWrapper position="start">{startIcon}</overridesMap.IconWrapper>
        )}

        <overridesMap.Input
          {...nativeInputProps}
          hasStartIcon={hasStartIcon}
          hasEndIcon={hasEndIcon}
          ref={inputRef}
          id={inputID}
          aria-invalid={error ? true : nativeInputProps['aria-invalid']}
          aria-describedby={describedBy}
          onChange={inputChange}
          onFocus={inputFocus}
          onBlur={inputBlur}
        />
        {hasEndIcon && (
          <overridesMap.IconWrapper position="end">{endIcon}</overridesMap.IconWrapper>
        )}
      </overridesMap.InputWrapper>
      {hasHint && <Hint id={hintID}>{hint}</Hint>}
      <overridesMap.ErrorText id={errorTextID} error={error}>
        {errorText}
      </overridesMap.ErrorText>
    </overridesMap.Container>
  );
};

export default React.forwardRef(TextArea);

export { default as TextAreaInput } from './TextAreaInput';
export * from './TextAreaInput';

export { default as TextAreaIconWrapper } from './TextAreaIconWrapper';
export * from './TextAreaIconWrapper';

export {
  TextFieldContainer,
  TextFieldInputWrapper,
  TextFieldLabel,
  TextFieldErrorText,
  TextFieldLabelAsterisk,
} from '../TextField';
