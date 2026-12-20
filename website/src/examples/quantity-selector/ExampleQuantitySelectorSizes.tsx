import React from 'react';
import styled from '@emotion/styled';
import QuantitySelector from '@via-profit/ui-kit/QuantitySelector';
import { useIntl } from 'react-intl';

const Column = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75em;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 1em;
`;

const Code = styled.code`
  min-width: 5em;
  font-size: 0.85em;
`;

const ExampleQuantitySelectorSizes: React.FC = () => {
  const intl = useIntl();
  const label = intl.formatMessage({ defaultMessage: 'Количество' });
  const increaseLabel = intl.formatMessage({ defaultMessage: 'Увеличить' });
  const decreaseLabel = intl.formatMessage({ defaultMessage: 'Уменьшить' });

  return (
    <Column>
      {(['small', 'medium', 'large'] as const).map(size => (
        <Row key={size}>
          <Code>{size}</Code>
          <QuantitySelector
            defaultValue={5}
            min={0}
            max={10}
            size={size}
            aria-label={label}
            increaseButtonLabel={increaseLabel}
            decreaseButtonLabel={decreaseLabel}
          />
        </Row>
      ))}
    </Column>
  );
};

export default ExampleQuantitySelectorSizes;
