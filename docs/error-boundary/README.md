# Граница ошибок

## Содержание

- [Описание](#описание)
- [Свой запасной экран](#свой-запасной-экран)
- [Отчёт об ошибке](#отчёт-об-ошибке)
- [Повторный рендер](#повторный-рендер)
- [Свойства](#свойства)

## Описание

`<ErrorBoundary>` ловит ошибки рендера, жизненного цикла и конструктора в дочернем дереве и показывает запасной экран вместо упавшей части. Ошибки обработчиков событий, асинхронных вызовов и самого `<ErrorBoundary>` он не ловит — их обрабатывайте отдельно.

Без `fallback` компонент показывает встроенный экран: в разработке — имя, текст и стек ошибки, в продакшене — `title` и `description`.

_Пример использования:_

<ExampleErrorBoundaryOverview />

## Свой запасной экран

Передайте `fallback`, если упавшая часть должна выглядеть иначе: короткое сообщение, кнопка «Повторить», сохранённая форма.

```tsx
import React from 'react';
import ErrorBoundary from '@via-profit/ui-kit/ErrorBoundary';
import InfoNote from '@via-profit/ui-kit/InfoNote';

<ErrorBoundary fallback={<InfoNote variant="error">Не удалось показать заказы</InfoNote>}>
  <Orders />
</ErrorBoundary>;
```

Запасной экран рисуется в ближайшей теме: отдельный `ThemeProvider` не нужен, компоненты кита внутри `fallback` получают тему страницы.

## Отчёт об ошибке

`onError` вызывается после того, как ошибка поймана, и получает её саму и `React.ErrorInfo` с `componentStack`. Подключите здесь Sentry или свой журнал:

```tsx
import ErrorBoundary from '@via-profit/ui-kit/ErrorBoundary';

<ErrorBoundary
  onError={(error, info) => {
    reportToSentry(error, { componentStack: info.componentStack });
  }}
>
  <App />
</ErrorBoundary>;
```

Стек компонентов React передаёт в `componentDidCatch`; если он не нужен, достаточно `onError={error => reportError(error)}`.

## Повторный рендер

После ошибки граница остаётся на запасном экране. Чтобы дать пользователю начать заново, смените `key` у `<ErrorBoundary>` — React создаст новую границу и снова смонтирует детей:

```tsx
<ErrorBoundary key={attempt} fallback={<Button onClick={() => setAttempt(a => a + 1)}>Повторить</Button>}>
  <Orders />
</ErrorBoundary>
```

## Свойства

У `<ErrorBoundary>` нет корневого элемента, поэтому лишние атрибуты он не принимает: настраиваются только пропсы ниже.

### `children`
Дерево, ошибки которого нужно поймать.
- Тип: `React.ReactNode`
- Обязательное: **да**

### `fallback`
Запасной экран вместо упавших детей.
- Тип: `React.ReactNode`
- По умолчанию: встроенный экран с текстом ошибки
- Обязательное: нет

### `title`
Заголовок встроенного экрана в продакшене. Не используется, если передан `fallback`.
- Тип: `React.ReactNode`
- По умолчанию: `'Something went wrong'`
- Обязательное: нет

### `description`
Текст встроенного экрана в продакшене. Не используется, если передан `fallback`.
- Тип: `React.ReactNode`
- По умолчанию: `'Please let the developers know'`
- Обязательное: нет

### `onError`
Вызывается после перехвата ошибки. Сюда подключают внешний журнал.
- Тип: `(error: Error, info: React.ErrorInfo) => void`
- По умолчанию: `undefined`
- Обязательное: нет
