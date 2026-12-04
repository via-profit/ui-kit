# Серверный рендеринг

## Содержание

- [Что уже готово](#что-уже-готово)
- [Тема на сервере](#тема-на-сервере)
- [Стили Emotion](#стили-emotion)
- [Next.js: App Router](#nextjs-app-router)
- [Next.js: Pages Router](#nextjs-pages-router)
- [Гидрация](#гидрация)
- [Клиентские блоки](#клиентские-блоки)
- [Проверка](#проверка)

## Что уже готово

Кит можно рендерить на сервере без дополнительной настройки:

- компоненты не обращаются к `window`/`document` при первом рендере;
- авто-id полей строятся на `React.useId`, поэтому совпадают на сервере и клиенте;
- всплывающие элементы (`Popper`, `Menu`, `Modal`, `Toast`) появляются только после открытия, в серверный HTML не попадают;
- `<ThemeProvider>` необязателен: без него используется тема по умолчанию.

Остаётся две задачи: собрать CSS Emotion в серверный HTML и не допустить расхождений при гидрации.

## Тема на сервере

Создавайте тему один раз — на модуле или в обработчике запроса, но не в теле компонента: `createTheme` возвращает новый объект, а новый объект на каждом рендере ломает мемоизацию.

```tsx
// theme.ts
import { createTheme } from '@via-profit/ui-kit/ThemeProvider';

export const theme = createTheme({
  color: { accentPrimary: '#0b6bcb' },
});
```

```tsx
import ThemeProvider from '@via-profit/ui-kit/ThemeProvider';
import { theme } from './theme';

<ThemeProvider theme={theme}>
  <App />
</ThemeProvider>;
```

Если тема зависит от пользователя или запроса, создавайте её на запрос: главное, чтобы на сервере и клиенте в гидрации участвовал один и тот же набор токенов.

## Стили Emotion

Emotion собирает стили во время рендера. Их нужно вставить в `<head>` серверного HTML, иначе страница на мгновение покажется без оформления.

Самый простой вариант — `renderStylesToString` из `@emotion/server` (установите его в приложение, это не зависимость кита):

```tsx
import { renderToString } from 'react-dom/server';
import { renderStylesToString } from '@emotion/server';
import ThemeProvider from '@via-profit/ui-kit/ThemeProvider';
import { theme } from './theme';
import App from './App';

export const renderPage = () => {
  const markup = renderToString(
    <ThemeProvider theme={theme}>
      <App />
    </ThemeProvider>,
  );

  // Стили Emotion уже внутри markup
  return `<!doctype html><html><head></head><body><div id="root">${renderStylesToString(markup)}</div></body></html>`;
};
```

`renderStylesToString` возвращает разметку вместе с тегами `<style data-emotion>`. Если нужен полный контроль над критическим CSS, используйте `extractCritical` и вставляйте стили в `<head>` самостоятельно.

## Next.js: App Router

В App Router стили Emotion вставляют через `useServerInsertedHTML`. Оберните приложение один раз в клиентский провайдер кэша:

```tsx
'use client';

import React from 'react';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { useServerInsertedHTML } from 'next/navigation';

export const EmotionCacheProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cache] = React.useState(() => {
    const instance = createCache({ key: 'css' });
    instance.compat = true;

    return instance;
  });

  useServerInsertedHTML(() => {
    const names = Object.keys(cache.inserted);

    if (names.length === 0) {
      return null;
    }

    const styles = names
      .map(name => (typeof cache.inserted[name] === 'string' ? cache.inserted[name] : ''))
      .join('');

    return (
      <style
        data-emotion={`${cache.key} ${names.join(' ')}`}
        dangerouslySetInnerHTML={{ __html: styles }}
      />
    );
  });

  return <CacheProvider value={cache}>{children}</CacheProvider>;
};
```

```tsx
// app/layout.tsx
import ThemeProvider from '@via-profit/ui-kit/ThemeProvider';
import { theme } from './theme';
import { EmotionCacheProvider } from './EmotionCacheProvider';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <EmotionCacheProvider>
          <ThemeProvider theme={theme}>{children}</ThemeProvider>
        </EmotionCacheProvider>
      </body>
    </html>
  );
}
```

## Next.js: Pages Router

В Pages Router стили собирают в `_document`:

```tsx
// pages/_document.tsx
import Document, { Head, Html, Main, NextScript } from 'next/document';
import { extractCriticalToChunks, constructStyleTagsFromChunks } from '@emotion/server';
import { renderToString } from 'react-dom/server';

export default class MyDocument extends Document {
  static async getInitialProps(ctx) {
    const page = await ctx.renderPage();
    const initialProps = await Document.getInitialProps(ctx);
    const chunks = extractCriticalToChunks(page.html);
    const styles = constructStyleTagsFromChunks(chunks);

    return { ...initialProps, styles: <>{initialProps.styles}{styles}</> };
  }

  render() {
    return (
      <Html lang="ru">
        <Head />
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
```

Провайдер темы кладут в `pages/_app.tsx` — так же, как в примере с `EmotionCacheProvider`, но кэш создают на модуле.

## Гидрация

- **Одна тема.** Если на сервере тема светлая, а на клиенте тёмная, разметка и стили разойдутся. Определяйте тему до рендера и передавайте её одинаково с обеих сторон.
- **Стабильные данные.** Не вызывайте `Math.random()` и `Date.now()` в рендере: значения на сервере и клиенте будут разными. Для дат передавайте их в пропсах; для «сегодня» в `<DatePicker>` сервер и клиент должны попасть в один день.
- **Авто-id.** `React.useId` даёт одинаковые id на сервере и клиенте при одинаковом дереве. Не переставляйте компоненты между рендерами.
- **Сторонние библиотеки.** Если библиотека рисует разную разметку на сервере и в браузере, оберните её в [`<NoSSR>`](../no-ssr/README.md).

## Клиентские блоки

`<NoSSR>` рендерит `fallback` на сервере и `children` после монтирования. Он не создаёт расхождений при гидрации и подходит для блоков, которым нужен `window`:

```tsx
import NoSSR from '@via-profit/ui-kit/NoSSR';
import Paragraph from '@via-profit/ui-kit/Typography/Paragraph';

<NoSSR fallback={<Paragraph>Загрузка…</Paragraph>}>
  <Paragraph>Ширина окна: {window.innerWidth}px</Paragraph>
</NoSSR>;
```

Помните: содержимое внутри `<NoSSR>` не попадает в серверный HTML.

## Проверка

Самый быстрый способ поймать проблему — отрендерить страницу в Node и поискать предупреждения React:

```tsx
import { renderToString } from 'react-dom/server';
import ThemeProvider from '@via-profit/ui-kit/ThemeProvider';
import { theme } from './theme';

renderToString(
  <ThemeProvider theme={theme}>
    <App />
  </ThemeProvider>,
);
```

В консоли не должно быть `Warning: Prop`, `did not match` и `useLayoutEffect`. Отсутствие `theme` тоже заметно: без провайдера кит пишет одно предупреждение и берёт тему по умолчанию.
