# Всплывающая панель

## Пример

Нажмите кнопку, затем закройте панель клавишей Esc или нажатием снаружи. После Esc фокус вернётся к кнопке.

<ExamplePopoverBasic />

```tsx
import React from 'react';
import Popover from '@via-profit/ui-kit/Popover';
import Button from '@via-profit/ui-kit/Button';

const ExamplePopoverBasic = () => {
  const [anchor, setAnchor] = React.useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = React.useState(false);
  const id = React.useId();

  return (
    <>
      <Button ref={setAnchor} aria-expanded={open} aria-haspopup="dialog"
        aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
        Как получить отчёт
      </Button>
      <Popover id={id} role="dialog" label="Отчёт" anchorElement={anchor}
        isOpen={open} onRequestClose={() => setOpen(false)} showArrow anchorPos="bottom">
        <p>Выберите период и нажмите «Сформировать».</p>
        <Button onClick={() => { setOpen(false); anchor?.focus(); }}>Понятно</Button>
      </Popover>
    </>
  );
};

export default ExamplePopoverBasic;
```

## Использование

Панель использует [Popper](../popper/README.md) для позиционирования. Привязка задаётся через `anchorElement`, положение и отступ — через `anchorPos` и `offset`. Автоматический выбор свободной стороны включён по умолчанию. `showArrow` добавляет указатель, `noPadding` убирает внутренние отступы.

Родитель управляет `isOpen` и обрабатывает `onRequestClose`. Для интерактивного содержимого задайте `role="dialog"` и `label`. Внутри модального окна элементы панели входят в его порядок перехода по Tab.
