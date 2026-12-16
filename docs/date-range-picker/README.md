# Диапазон дат

## Пример

Первый выбранный день отмечает начало черновика. Второй завершает диапазон и вызывает `onChange`. Можно выбирать в обратном порядке. Клавиша Esc отменяет черновик.

<ExampleDateRangePickerBasic />

```tsx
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
```

## Использование

Значение `DateRange` — пара `[Date | null, Date | null]` или `null`. Одну границу можно оставить пустой в `value`, `defaultValue` и `quickRanges`. Сброс передаёт `null`. Ограничения `minDate` и `maxDate` применяются по местным календарным дням и к кнопкам готовых периодов.

Поле открывается по Enter, пробелу или стрелке вниз. Для управления видимостью доступны `isOpen`, `defaultOpen` и `onOpenChange`. Строку в поле можно настроить через `formatValue`, язык календаря через `locale`. Ввод с клавиатуры осуществляется внутри календаря.
