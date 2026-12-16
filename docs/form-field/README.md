# Оболочка поля

## Пример

Поле связывает подпись, подсказку и ошибку с элементом ввода. Попробуйте ввести короткий код. Текст подсказки останется доступным вместе с ошибкой.

<ExampleFormFieldBasic />

```tsx
import React from 'react';
import FormField from '@via-profit/ui-kit/FormField';

const ExampleFormFieldBasic = () => {
  const [code, setCode] = React.useState('');

  return (
    <FormField
      label="Код заявки"
      hint="Четыре цифры из письма"
      error={code !== '' && !/^\d{4}$/.test(code)}
      errorText="Проверьте код"
    >
      {props => (
        <input {...props} inputMode="numeric" value={code}
          onChange={event => setCode(event.target.value)} />
      )}
    </FormField>
  );
};

export default ExampleFormFieldBasic;
```

## Использование

Если передан один элемент, он получает `id`, `aria-describedby` и состояние доступности автоматически. Для составного поля используйте функцию и передайте полученные свойства фокусируемому элементу. `requiredAsterisk` управляет отметкой у подписи. Для браузерной валидации укажите `required` на самом поле.

В `TextField`, `TextArea`, `Selectbox`, `Autocomplete` и `DatePicker` подсказку можно передать прямо в `hint`. Повторно оборачивать их в `FormField` не нужно.
