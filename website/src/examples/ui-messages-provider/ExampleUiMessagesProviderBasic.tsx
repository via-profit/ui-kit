import React from 'react';
import UiMessagesProvider from '@via-profit/ui-kit/UiMessagesProvider';
import DateRangePicker from '@via-profit/ui-kit/DateRangePicker';

const ExampleUiMessagesProviderBasic = () => {
  return (
    <UiMessagesProvider messages={{ today: 'Сегодня', reset: 'Сбросить', chooseRange: 'Выбор дат' }}>
      <UiMessagesProvider messages={{ reset: 'Очистить период' }}>
        <DateRangePicker label="Даты поездки" locale="ru-RU" />
      </UiMessagesProvider>
    </UiMessagesProvider>
  );
};

export default ExampleUiMessagesProviderBasic;
