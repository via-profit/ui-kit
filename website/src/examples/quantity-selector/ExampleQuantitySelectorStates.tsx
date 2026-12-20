import React from 'react';
import styled from '@emotion/styled';
import QuantitySelector from '@via-profit/ui-kit/QuantitySelector';
import { FormattedMessage, useIntl } from 'react-intl';

const Column = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1em;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 1em;
`;

const ExampleQuantitySelectorStates: React.FC = () => {
  const intl = useIntl();
  const label = intl.formatMessage({ defaultMessage: 'Количество' });
  const increaseLabel = intl.formatMessage({ defaultMessage: 'Увеличить' });
  const decreaseLabel = intl.formatMessage({ defaultMessage: 'Уменьшить' });

  return (
    <Column>
      <Row>
        <FormattedMessage defaultMessage="Недоступно" />
        <QuantitySelector
          defaultValue={2}
          min={0}
          max={10}
          disabled
          aria-label={label}
          increaseButtonLabel={increaseLabel}
          decreaseButtonLabel={decreaseLabel}
        />
      </Row>
      <Row>
        <FormattedMessage defaultMessage="Только чтение" />
        <QuantitySelector
          defaultValue={2}
          min={0}
          max={10}
          readOnly
          aria-label={label}
          increaseButtonLabel={increaseLabel}
          decreaseButtonLabel={decreaseLabel}
        />
      </Row>
    </Column>
  );
};

export default ExampleQuantitySelectorStates;
