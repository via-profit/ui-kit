import React from 'react';
import styled from '../ThemeProvider/styled';

export type QuantitySelectorLiveRegionProps = React.HTMLAttributes<HTMLSpanElement>;

const StyledLiveRegion = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
`;

export const QuantitySelectorLiveRegion = React.forwardRef(
  (props: QuantitySelectorLiveRegionProps, ref: React.ForwardedRef<HTMLSpanElement>) => (
    <StyledLiveRegion {...props} aria-live="polite" aria-atomic="true" ref={ref} />
  ),
);

QuantitySelectorLiveRegion.displayName = 'QuantitySelectorLiveRegion';

export default QuantitySelectorLiveRegion;
