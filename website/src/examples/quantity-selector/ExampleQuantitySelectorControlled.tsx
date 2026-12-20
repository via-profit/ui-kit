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

const ExampleQuantitySelectorControlled: React.FC = () => {
  const intl = useIntl();
  const [value, setValue] = React.useState(3);
  const [committed, setCommitted] = React.useState(3);

  return (
    <Column>
      <QuantitySelector
        value={value}
        onChange={setValue}
        onChangeCommit={setCommitted}
        min={1}
        max={20}
        aria-label={intl.formatMessage({ defaultMessage: 'Количество' })}
        increaseButtonLabel={intl.formatMessage({ defaultMessage: 'Увеличить' })}
        decreaseButtonLabel={intl.formatMessage({ defaultMessage: 'Уменьшить' })}
      />
      <small>
        <FormattedMessage
          defaultMessage="Значение: {value}, подтверждено: {committed}"
          values={{ value, committed }}
        />
      </small>
    </Column>
  );
};

export default ExampleQuantitySelectorControlled;
