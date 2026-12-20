import React from 'react';
import styled from '../ThemeProvider/styled';
import { themeFocusRing } from '../ThemeProvider/tokens';

export type QuantitySelectorInputProps = React.InputHTMLAttributes<HTMLInputElement>;

const StyledInput = styled.input`
  display: inline-flex;
  flex: 0 0 auto;
  box-sizing: border-box;
  min-width: max(${({ theme }) => theme.sizes.touch}, 2.75em);
  width: max(${({ theme }) => theme.sizes.touch}, 2.75em);
  margin: 0;
  padding: 0 0.5em;
  border: 0;
  border-radius: ${({ theme }) => theme.shape.radius.sm};
  outline: 0;
  background-color: transparent;
  color: inherit;
  font: inherit;
  line-height: 1.2;
  text-align: center;
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum';
  ${({ theme }) => themeFocusRing(theme)}
`;

export const QuantitySelectorInput = React.forwardRef(
  (props: QuantitySelectorInputProps, ref: React.ForwardedRef<HTMLInputElement>) => (
    <StyledInput {...props} ref={ref} />
  ),
);

QuantitySelectorInput.displayName = 'QuantitySelectorInput';

export default QuantitySelectorInput;
