# Подписи интерфейса

## Пример

Откройте календарь, чтобы увидеть подписи кнопок. Вложенный провайдер меняет только подпись сброса. Кнопка «Сегодня» наследует текст из внешнего словаря.

<ExampleUiMessagesProviderBasic />

```tsx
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
```

## Использование

Провайдер принимает `messages: Partial<UiMessages>`. Список ключей экспортируется как `defaultMessages`. Без провайдера сохраняются встроенные подписи. Явное свойство компонента, например `todayButtonLabel`, имеет приоритет. Через `useUiMessages()` словарь доступен и в собственных компонентах.

Параметр `locale` календаря по-прежнему управляет названиями месяцев и дней недели.
