# Раздел формы

## Пример

В этом примере раздел можно свернуть, пока адрес заполнен. Очистите поле, чтобы проверить поведение при ошибке.

<ExampleFormSectionBasic />

```tsx
import React from 'react';
import FormSection from '@via-profit/ui-kit/FormSection';
import TextField from '@via-profit/ui-kit/TextField';

const ExampleFormSectionBasic = () => {
  const [city, setCity] = React.useState('Пермь');

  return (
    <FormSection header="Доставка" collapsible summary={city}
      invalid={!city.trim()} errorText="Заполните адрес доставки">
      <TextField fullWidth label="Город" value={city}
        onChange={event => setCity(event.target.value)} />
    </FormSection>
  );
};

export default ExampleFormSectionBasic;
```

## Использование

Параметр `collapsible` включает сворачивание. По умолчанию раздел открыт. Для внешнего управления передайте `isOpen` и `onOpenChange`, для начального состояния — `defaultOpen`.

Заголовок передаётся в `header`, пояснение — в `subheader`, краткое содержание — в `summary`, действия — в `actions`. Пока `invalid` равен `true`, раздел остаётся раскрытым. После исправления ошибки снова действует выбранное состояние.
