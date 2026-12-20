import React from 'react';

import QuantitySelectorButton, { QuantitySelectorButtonProps } from './QuantitySelectorButton';

export const QuantitySelectorIncreaseButton = React.forwardRef(
  (props: QuantitySelectorButtonProps, ref: React.ForwardedRef<HTMLButtonElement>) => (
    <QuantitySelectorButton {...props} ref={ref}>
      +
    </QuantitySelectorButton>
  ),
);

QuantitySelectorIncreaseButton.displayName = 'QuantitySelectorIncreaseButton';

export default QuantitySelectorIncreaseButton;
