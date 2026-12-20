import React from 'react';
import styled from '@emotion/styled';
import QuantitySelector from '@via-profit/ui-kit/QuantitySelector';
import type { QuantitySelectorLayout } from '@via-profit/ui-kit/QuantitySelector';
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
  min-width: 7em;
  font-size: 0.85em;
`;

const layouts: readonly QuantitySelectorLayout[] = ['center', 'value-left', 'value-right'];

const ExampleQuantitySelectorLayouts: React.FC = () => {
  const intl = useIntl();
  const label = intl.formatMessage({ defaultMessage: 'Количество' });
  const increaseLabel = intl.formatMessage({ defaultMessage: 'Увеличить' });
  const decreaseLabel = intl.formatMessage({ defaultMessage: 'Уменьшить' });

  return (
    <Column>
      {layouts.map(layout => (
        <Row key={layout}>
          <Code>{layout}</Code>
          <QuantitySelector
            defaultValue={5}
            min={0}
            max={10}
            layout={layout}
            aria-label={label}
            increaseButtonLabel={increaseLabel}
            decreaseButtonLabel={decreaseLabel}
          />
        </Row>
      ))}
    </Column>
  );
};

export default ExampleQuantitySelectorLayouts;
