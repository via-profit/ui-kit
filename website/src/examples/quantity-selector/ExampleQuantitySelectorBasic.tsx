import React from 'react';
import styled from '@emotion/styled';
import QuantitySelector from '@via-profit/ui-kit/QuantitySelector';
import { FormattedMessage, useIntl } from 'react-intl';

const Column = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5em;
`;

const ExampleQuantitySelectorBasic: React.FC = () => {
  const intl = useIntl();
  const [committed, setCommitted] = React.useState(1);

  return (
    <Column>
      <QuantitySelector
        defaultValue={1}
        min={0}
        max={99}
        aria-label={intl.formatMessage({ defaultMessage: 'Количество' })}
        increaseButtonLabel={intl.formatMessage({ defaultMessage: 'Увеличить' })}
        decreaseButtonLabel={intl.formatMessage({ defaultMessage: 'Уменьшить' })}
        onChangeCommit={setCommitted}
      />
      <small>
        <FormattedMessage
          defaultMessage="Подтверждённое значение: {value}"
          values={{ value: committed }}
        />
      </small>
    </Column>
  );
};

export default ExampleQuantitySelectorBasic;
