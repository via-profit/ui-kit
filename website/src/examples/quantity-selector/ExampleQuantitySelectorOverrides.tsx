import React from 'react';
import styled from '@emotion/styled';
import QuantitySelector from '@via-profit/ui-kit/QuantitySelector';
import QuantitySelectorContainer from '@via-profit/ui-kit/QuantitySelector/QuantitySelectorContainer';
import QuantitySelectorDecreaseButton from '@via-profit/ui-kit/QuantitySelector/QuantitySelectorDecreaseButton';
import QuantitySelectorIncreaseButton from '@via-profit/ui-kit/QuantitySelector/QuantitySelectorIncreaseButton';
import QuantitySelectorValue from '@via-profit/ui-kit/QuantitySelector/QuantitySelectorValue';
import { useIntl } from 'react-intl';

// Defined once at module level, not during the render
const Container = styled(QuantitySelectorContainer)`
  border-color: #0b6bcb;
  border-radius: 1.5em;
  padding: 0.2em;
`;

const DecreaseButton = styled(QuantitySelectorDecreaseButton)`
  border-radius: 50%;
  background-color: #0b6bcb;
  color: #fff;
`;

const IncreaseButton = styled(QuantitySelectorIncreaseButton)`
  border-radius: 50%;
  background-color: #0b6bcb;
  color: #fff;
`;

const Value = styled(QuantitySelectorValue)`
  min-width: 4em;
  font-weight: 700;
`;

const overrides = { Container, DecreaseButton, IncreaseButton, Value };

const ExampleQuantitySelectorOverrides: React.FC = () => {
  const intl = useIntl();

  return (
    <QuantitySelector
      defaultValue={5}
      min={0}
      max={10}
      overrides={overrides}
      aria-label={intl.formatMessage({ defaultMessage: 'Количество' })}
      increaseButtonLabel={intl.formatMessage({ defaultMessage: 'Увеличить' })}
      decreaseButtonLabel={intl.formatMessage({ defaultMessage: 'Уменьшить' })}
    />
  );
};

export default ExampleQuantitySelectorOverrides;
