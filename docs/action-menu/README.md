# Меню действий

## Пример

Кнопка раскрывает список команд. Стрелки пропускают разделители и недоступные действия. При выборе команды `onSelect` получает её идентификатор.

<ExampleActionMenuBasic />

```tsx
import React from 'react';
import ActionMenu from '@via-profit/ui-kit/ActionMenu';

const ExampleActionMenuBasic = () => {
  const [result, setResult] = React.useState('Команда не выбрана');

  return (
    <>
      <ActionMenu label="Действия с файлом" trigger="Действия"
        items={[
          { id: 'copy', label: 'Создать копию' },
          { id: 'share', label: 'Поделиться', disabled: true },
          { id: 'remove', label: 'Удалить', danger: true, separatorBefore: true },
        ]}
        onSelect={id => setResult('Выбрана команда ' + id)}
      />
      <p role="status">{result}</p>
    </>
  );
};

export default ExampleActionMenuBasic;
```

## Использование

Передавайте уникальный строковый `id` и подпись `label` для каждой команды. Также доступны `icon`, `danger`, `disabled` и `separatorBefore`. Кнопка без `trigger` показывает многоточие. Доступное имя задаёт обязательное свойство `label`.

Для начального состояния используйте `defaultOpen`, для внешнего управления — `isOpen` и `onOpenChange`. В `overrides` можно заменить кнопку `Trigger` и пункт `Item`.
