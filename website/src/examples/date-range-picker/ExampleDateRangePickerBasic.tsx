import React from 'react';
import DateRangePicker from '@via-profit/ui-kit/DateRangePicker';
import UiMessagesProvider from '@via-profit/ui-kit/UiMessagesProvider';

const ExampleDateRangePickerBasic = () => {
  const [month, setMonth] = React.useState<Date | null>(null);
  React.useEffect(() => {
    const now = new Date();
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  }, []);

  return (
    <UiMessagesProvider messages={{ today: 'Сегодня', reset: 'Сбросить', chooseRange: 'Выбрать период' }}>
      <DateRangePicker label="Период отчёта" hint="Выберите две даты" fullWidth
        quickRanges={month ? [{ label: 'С начала месяца', value: [month, null] }] : []} />
    </UiMessagesProvider>
  );
};

export default ExampleDateRangePickerBasic;
