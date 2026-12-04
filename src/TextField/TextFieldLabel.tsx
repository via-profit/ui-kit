import * as React from 'react';
import styled from '../ThemeProvider/styled';

export interface TextFieldLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  readonly error?: boolean;
  readonly focused?: boolean;
}

const Label = styled.label<{ $error?: boolean; $focused?: boolean }>`
  font-size: 0.8em;
  margin-bottom: 0.2em;
`;

export const TextFieldLabel = React.forwardRef(
  (props: TextFieldLabelProps, ref: React.ForwardedRef<HTMLLabelElement>) => {
    const { children, error, focused, ...nativeProps } = props;

    return (
      <Label {...nativeProps} $error={error} $focused={focused} ref={ref}>
        {children}
      </Label>
    );
  },
);

TextFieldLabel.displayName = 'TextFieldLabel';
export default TextFieldLabel;
