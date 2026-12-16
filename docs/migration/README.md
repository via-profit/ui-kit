# Миграция между версиями

## Содержание

- [Изменения после 0.15](#изменения-после-015)
- [0.14 → 0.15](#014--015)
- [0.13 → 0.14](#013--014)

## Изменения после 0.15

- `Selectbox` и `Autocomplete` продолжают вызывать `onRequestOpen` и `onRequestClose`. Для перехода замените оба обработчика на `onOpenChange={setOpen}`. Если не передавать `isOpen`, список управляет собой. Такой же режим есть у `DatePicker`.
- При расширении темы через `declare module` удалите дубли новых встроенных полей. Дополнительные размеры объявляйте в `UIThemeOverrideSizes`, радиусы в `UIThemeOverrideRadius`. В типах вида `Required<UIThemeOverrides>` укажите хотя бы `sizes: {}` и `motion: {}`. Для обычного `createTheme` они необязательны.
- В `Selectbox` используйте тип `SelectboxMenuProps`. Старое имя `SelectbosMenuProps` сохранено. Компоненты для `overrides` и их типы можно импортировать из точки входа соответствующего компонента. Сохраняйте `ref` и передавайте исходные свойства в переопределённый элемент.

### Диалоги и панели

```tsx
import { Dialog, Drawer } from '@via-profit/ui-kit/Modal';

<>
<Dialog isOpen={open} onRequestClose={close} title="Редактирование"
  subtitle="Профиль клиента" actions={<Button onClick={save}>Сохранить</Button>}>
  <TextField label="Имя" hint="Как обращаться к клиенту" />
</Dialog>

<Drawer anchor="right" size="large" isOpen={open} onRequestClose={close}>
  {content}
</Drawer>
</>
```

Диалог с одними `children` сохраняет прежнюю разметку. Добавьте `title`, `subtitle`, `icon`, `footer` или `actions`, чтобы включить структуру. Кнопку закрытия можно скрыть через `showCloseButton={false}`. Если заголовка нет, задайте `aria-label` или `aria-labelledby`. У обоих компонентов есть размеры `small`, `medium`, `large` и `full`. У боковой панели `anchor` передаётся и в переопределённые части.

## 0.14 → 0.15

Версия перед 1.0: убрано всё помеченное устаревшим, API приведён к одной шкале, тема стала безопаснее. Поведение по умолчанию почти не меняется — в основном удаляются старые имена.

### Размеры Tabs

Значения переименованы по единой шкале `small` · `medium` · `large`:

| Было | Стало |
|---|---|
| `<Tabs size="s">` | `<Tabs size="small">` |
| `<Tabs size="m">` | `<Tabs size="medium">` |
| `<Tabs size="l">` | `<Tabs size="large">` |

Если размер задавали через переменную с типом `TabsSize`, обновите её значения. `TabsSize` теперь псевдоним общего `Size`.

### Удалённые API

| Удалено | Замена |
|---|---|
| `Color.rgbString()`, `hslString()`, `hexString()` | `toRgbString()`, `toHslString()`, `toHexString()` |
| `Color.rgb()` | геттеры `color.r`, `color.g`, `color.b`, `color.a` |
| `Color.parseColor()`, `Color.hslToRgb()`, `Color.getHextByWebColor()`, `Color.intToRGB()`, `Color.uuidToColor()` | `Color.fromString()`, `Color.fromHsl()`, `Color.fromUuid()` |
| `LoadingIndicator`, `StaticLoadingIndicator` и их типы | `Spinner`, `LoadingOverlay` и их типы |
| `Typography/Base` | `Typography/Span` |
| `MenuItemCommonProps` | `MenuItemProps` |
| `DatePicker` `toodayButtonLabel` | `todayButtonLabel` |

### Тема

- `<ThemeProvider>` необязателен: без него работает тема по умолчанию с одним предупреждением в консоли. Проп `theme` тоже опционален.
- Аугментация `Theme` для `@emotion/react` поставляется с пакетом. Удалите свой `@types/emotion.d.ts` с `interface Theme extends UITheme`: второй `extends` не нужен. Свои поля добавляйте declaration merging'ом (`interface Theme { … }`).
- Невалидный цвет в `createTheme` больше не роняет создание темы: кит предупреждает и берёт цвет по умолчанию.
- `shape.radiusFactor` принимает любое число, а не только десятые доли.

### Поля выбора

`Selectbox`, `Autocomplete` и `DatePicker` поддерживают неуправляемый режим: `value` и `onChange` необязательны, появился `defaultValue`. Управляемый `Selectbox` без `onChange` теперь предупреждает в консоли. Старый код с `value` и `onChange` продолжает работать без изменений.

### Сборка и требования

- Node.js 18 и новее (`engines` больше не `>=16.x`);
- в пакете есть source maps и declaration maps;
- тестовые файлы в пакет не попадают;
- `repository` в `package.json` — `https`.

## 0.13 → 0.14

Репозиторий перестроен, публичный пакет не менялся:

- библиотека — `src/`, документация — `docs/`, сайт — `website/` со своими зависимостями;
- npm workspaces больше не используются;
- публикация по-прежнему из `dist/`, публичные пути импорта те же: `@via-profit/ui-kit/Button`, `@via-profit/ui-kit/Button/ButtonContainer`;
- сайт запускается через `npm run website`, собирается через `npm run website:build`.

Если в проекте были прямые импорты из `dist/` или с расширением `.js`, уберите их: карта `exports` такие пути не пропускает.

Полный список изменений с мотивацией — в [CHANGELOG](../../CHANGELOG.md).
