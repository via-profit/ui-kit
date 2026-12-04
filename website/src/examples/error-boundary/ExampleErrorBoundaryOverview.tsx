import React from 'react';

import Button from '@via-profit/ui-kit/Button';
import ErrorBoundary from '@via-profit/ui-kit/ErrorBoundary';
import InfoNote from '@via-profit/ui-kit/InfoNote';

const Bomb: React.FC = () => {
  const [explode, setExplode] = React.useState(false);

  if (explode) {
    throw new Error('Демонстрационная ошибка');
  }

  return (
    <Button color="primary" onClick={() => setExplode(true)}>
      Сломать компонент
    </Button>
  );
};

const ExampleErrorBoundaryOverview: React.FC = () => (
  <ErrorBoundary
    fallback={
      <InfoNote variant="error" title="Компонент упал" style={{ maxWidth: '32em' }}>
        Остальная страница работает: граница ошибок заменила только сломанную часть.
      </InfoNote>
    }
  >
    <Bomb />
  </ErrorBoundary>
);

export default ExampleErrorBoundaryOverview;
