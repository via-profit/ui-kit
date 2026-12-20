import React from 'react';
import styled from '@emotion/styled';
import QuantitySelector from '@via-profit/ui-kit/QuantitySelector';
import { useIntl } from 'react-intl';

const Column = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5em;
`;

const ExampleQuantitySelectorFormat: React.FC = () => {
  const intl = useIntl();
  const label = intl.formatMessage({ defaultMessage: 'Количество' });
  const increaseLabel = intl.formatMessage({ defaultMessage: 'Увеличить' });
  const decreaseLabel = intl.formatMessage({ defaultMessage: 'Уменьшить' });
  const [value, setValue] = React.useState(2500);

  return (
    <Column>
      <QuantitySelector
        value={value}
        onChange={setValue}
        min={0}
        max={10000}
        step={500}
        formatOptions={{ useGrouping: true }}
        aria-label={label}
        increaseButtonLabel={increaseLabel}
        decreaseButtonLabel={decreaseLabel}
      />
      <small>
        {intl.formatMessage(
          { defaultMessage: 'Сырое значение для логики: {value}' },
          { value },
        )}
      </small>
    </Column>
  );
};

export default ExampleQuantitySelectorFormat;
