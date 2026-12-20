import React from 'react';

import QuantitySelectorButton, { QuantitySelectorButtonProps } from './QuantitySelectorButton';

export const QuantitySelectorDecreaseButton = React.forwardRef(
  (props: QuantitySelectorButtonProps, ref: React.ForwardedRef<HTMLButtonElement>) => (
    <QuantitySelectorButton {...props} ref={ref}>
      {'−'}
    </QuantitySelectorButton>
  ),
);

QuantitySelectorDecreaseButton.displayName = 'QuantitySelectorDecreaseButton';

export default QuantitySelectorDecreaseButton;
