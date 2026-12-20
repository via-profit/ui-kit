# Выбор количества

## Содержание

- [Описание](#описание)
- [Значение и шаг](#значение-и-шаг)
- [Ручной ввод](#ручной-ввод)
- [Удержание и колесо мыши](#удержание-и-колесо-мыши)
- [Компоновка и размер](#компоновка-и-размер)
- [Состояния](#состояния)
- [Форматирование](#форматирование)
- [Клавиатура и доступность](#клавиатура-и-доступность)
- [Переопределение](#переопределение)
- [Свойства](#свойства)

## Описание

Компонент `<QuantitySelector>` выбирает числовое значение: количество товара, число мест, повторений. Значение меняют кнопками «−» и «+», вводят вручную, удерживают кнопку для быстрого изменения и двигают с клавиатуры. Компонент состоит из трёх частей: кнопка уменьшения, значение и кнопка увеличения.

Без свойства `value` компонент неконтролируемый: он сам хранит значение, а начальное задаёт `defaultValue`. По умолчанию это `1` в пределах `min` и `max`. Начальное значение `defaultValue={1}`, `min={0}`, `max={99}` — типичный выбор количества в корзине.

У компонента нет видимой подписи. Назовите его для программ чтения с экрана через `aria-label` или `aria-labelledby`. Подписи кнопок по умолчанию на английском: `Increase` и `Decrease`. Передайте `increaseButtonLabel` и `decreaseButtonLabel` на языке интерфейса или задайте общие подписи через [`<UiMessagesProvider>`](../ui-messages-provider/README.md) ключами `quantity`, `increase` и `decrease`.

_Пример использования:_

```tsx
import React from 'react';
import QuantitySelector from '@via-profit/ui-kit/QuantitySelector';

const Example: React.FC = () => {
  const [committed, setCommitted] = React.useState(1);

  return (
    <>
      <QuantitySelector
        defaultValue={1}
        min={0}
        max={99}
        aria-label="Количество"
        increaseButtonLabel="Увеличить"
        decreaseButtonLabel="Уменьшить"
        onChangeCommit={setCommitted}
      />
      <span>Подтверждённое значение: {committed}</span>
    </>
  );
};

export default Example;
```

<ExampleQuantitySelectorBasic />

## Значение и шаг

- `min` и `max` ограничивают значение, по умолчанию от `0` до `Infinity`. На границе соответствующая кнопка становится недоступной;
- `step` — шаг кнопок, стрелок и колеса, по умолчанию `1`. Значение меняется арифметически: `value + step`, без привязки к сетке;
- `largeStep` — шаг `Shift+Arrow` и `PageUp`/`PageDown`, по умолчанию `10 * step`;
- `smallStep` — шаг `Alt+Arrow`, по умолчанию `step / 10`;
- `snapOnStep` — приводить значение к ближайшему шагу от `min` при подтверждении ручного ввода и при внешнем обновлении контролируемого `value`. Исправленное значение передаётся в `onChange`;
- `onChange` вызывается при каждом изменении: от кнопки, шага удержания, клавиши, колеса и ручного ввода;
- `onChangeCommit` вызывается по завершении взаимодействия: после отпускания кнопки (одиночный клик или удержание), при подтверждении ввода по `Enter` или `blur`, а также после изменения с клавиатуры или колесом. Во время удержания он не вызывается на каждом шаге — его удобно использовать для запроса на сервер.

Для контролируемого режима передайте `value` вместе с `onChange`, для неконтролируемого — `defaultValue`. В контролируемом режиме компонент сам значение не хранит. Если переданное `value` вышло за границы или не попало на шаг при `snapOnStep`, компонент показывает исправленное значение и передаёт его в `onChange`.

```tsx
const [quantity, setQuantity] = React.useState(3);
const [committed, setCommitted] = React.useState(3);

<QuantitySelector
  value={quantity}
  onChange={setQuantity}
  onChangeCommit={setCommitted}
  min={1}
  max={20}
  aria-label="Количество"
  increaseButtonLabel="Увеличить"
  decreaseButtonLabel="Уменьшить"
/>;
```

<ExampleQuantitySelectorControlled />

В некорректных свойствах компонент не падает, а берёт безопасное значение и предупреждает в консоли в режиме разработки: при `min > max` значение ограничивается `min`, `step <= 0` заменяется на `1`, некорректные `largeStep` и `smallStep` — на значения по умолчанию, `longPressAcceleration` вне диапазона `(0, 1)` — на `0.85`.

## Ручной ввод

Клик по значению, `Enter` или `Space` на нём открывает поле ввода: вместо числа появляется `<input type="text">` с `inputMode="numeric"` и текущим значением. Поле сразу получает фокус, а текст выделяется.

- ввод допускает только цифры и знак минус, если `min < 0`. Невалидные символы игнорируются, поле остаётся с последним допустимым значением;
- `Enter` применяет значение с ограничением по `min`/`max` и снапом при `snapOnStep`;
- `Escape` отменяет ввод и возвращает предыдущее значение;
- уход фокуса (`blur`) применяет значение так же, как `Enter`;
- пустое поле или незавершённый ввод при подтверждении возвращает последнее валидное значение;
- ведущие нули разбираются как число: `007` — это `7`.

После `Enter` и `Escape` фокус возвращается на значение. При уходе фокуса значение применяется, а фокус остаётся там, куда пользователь перешёл.

В режиме ввода отображается и редактируется «сырое» число: `formatOptions` не влияет на содержимое поля.

## Удержание и колесо мыши

Нажатие и удержание кнопки «−» или «+» сначала ждёт `longPressDelay` (450 мс), затем начинает автоматически менять значение. Интервал между шагами стартует с `longPressInterval` (300 мс) и на каждом шаге сокращается: `nextInterval = max(currentInterval * longPressAcceleration, longPressMinInterval)`. По умолчанию коэффициент ускорения `0.85`, минимальный интервал `40` мс. Короткое нажатие даёт одно изменение на `step`, быстрый двойной клик — два одиночных изменения без ускорения.

Автоизменение прекращается при отпускании кнопки, `pointercancel`, уходе указателя, потере фокуса или достижении границы. При достижении `min`/`max` кнопка становится недоступной, а таймеры сбрасываются. Все таймеры очищаются и при размонтировании компонента.

На touch-устройствах кнопки используют `touch-action: manipulation`. Если палец сдвинулся больше чем на 8 пикселей или браузер прислал `pointercancel`, удержание отменяется и значение не меняется. Контекстное меню на кнопках отключено, чтобы долгое удержание не вызывало его на телефоне. При включённой настройке `prefers-reduced-motion` ускорение отключается: автоизменение продолжается с фиксированным интервалом `longPressInterval`.

Свойство `changeOnWheel` (по умолчанию `false`) разрешает менять значение колесом мыши на `step`, пока фокус находится внутри компонента, а указатель — над значением. В остальных случаях колесо прокручивает страницу.

```tsx
<QuantitySelector
  defaultValue={1}
  min={0}
  max={99}
  changeOnWheel
  longPressDelay={450}
  longPressInterval={300}
  longPressMinInterval={40}
  longPressAcceleration={0.85}
  aria-label="Количество"
/>
```

## Компоновка и размер

Свойство `layout` задаёт визуальный порядок частей:

- `center` — значение между кнопками (по умолчанию): `[−] 5 [+]`;
- `value-left` — значение слева, затем кнопки: `5 [−] [+]`;
- `value-right` — кнопки слева, значение справа: `[−] [+] 5`.

Порядок элементов в DOM всегда остаётся `[−] [значение] [+]`, поэтому порядок `Tab` не меняется при любой компоновке. Визуальное положение задаётся только CSS `order`. В раскладке `dir="rtl"` строка автоматически зеркалируется, а DOM-порядок остаётся прежним. Вертикальные компоновки в компонент не входят: их можно сделать своим `className` или переопределением.

Свойство `size` принимает общую шкалу ui-kit: `small`, `medium` (по умолчанию) и `large`. Кнопки сохраняют размер сенсорной цели из темы (`theme.sizes.touch`, по умолчанию `2.75rem`), поэтому остаются удобными для нажатия пальцем при любом размере. Цвета и рамка берутся из темы: `theme.color.border`, `theme.color.fieldBackground`, `theme.color.textPrimary` и `theme.color.accentPrimary`.

<ExampleQuantitySelectorLayouts />

<ExampleQuantitySelectorSizes />

## Состояния

- `disabled` — весь компонент недоступен: кнопки заблокированы, значение не получает фокус и не открывает ввод;
- `readOnly` — значение изменить нельзя, но оно остаётся в фокусе и доступно для выделения и копирования. Кнопки заблокированы, ввод по клику и клавишам не открывается.

Контейнер получает `data-disabled="true"` при `disabled` и `data-readonly="true"` при `readOnly`; кнопки — `data-disabled="true"` и `data-pressed="true"` во время активного удержания. По этим атрибутам компонент можно стилизовать снаружи.

<ExampleQuantitySelectorStates />

## Форматирование

Свойство `formatOptions` принимает параметры `Intl.NumberFormat`: разделители тысяч, дробные знаки, стиль процента. Отформатированное значение показывается в компоненте и попадает в `aria-valuetext`. Ввод, `onChange` и `onChangeCommit` всегда работают с «сырым» числом.

```tsx
<QuantitySelector
  defaultValue={2500}
  min={0}
  max={10000}
  step={500}
  formatOptions={{ useGrouping: true }}
  aria-label="Количество"
/>
```

<ExampleQuantitySelectorFormat />

## Клавиатура и доступность

Компонент состоит из группы с ролью `group` и доступным именем из `aria-label`; у значения роль `spinbutton`, атрибуты `aria-valuenow`, `aria-valuemin`, `aria-valuemax` и `aria-valuetext`, а также `tabIndex`. Кнопки — нативные `<button type="button">` с `aria-label`. Контейнер получает `aria-disabled` при `disabled`, значение — `aria-disabled` и `aria-readonly` в соответствующих состояниях.

Tab и Shift+Tab проходят в порядке DOM: кнопка «−», значение, кнопка «+». На значении работают:

| Клавиша | Действие |
| --- | --- |
| `ArrowUp` / `ArrowDown` | `+ step` / `− step` |
| `Shift` + `ArrowUp` / `ArrowDown` | `± largeStep` |
| `Alt` + `ArrowUp` / `ArrowDown` | `± smallStep` |
| `Home` / `End` | `min` / `max` (если максимум ограничен) |
| `PageUp` / `PageDown` | `± largeStep` |
| `Enter` / `Space` | открыть поле ручного ввода |

На кнопках `Enter` и `Space` выполняют одиночное изменение. Правила ограничения по `min`/`max` и снап при `snapOnStep` действуют для клавиатуры так же, как для кнопок.

Итоговое значение озвучивается через скрытую область `aria-live="polite"` с задержкой 300 мс после последнего изменения, поэтому при удержании не читается каждый промежуточный шаг. Подписи по умолчанию можно заменить свойствами `aria-label`, `increaseButtonLabel`, `decreaseButtonLabel` или словарём `UiMessagesProvider`. Видимую обводку фокуса задаёт тема через `themeFocusRing`.

Для отправки значения в форме передайте `name`: компонент добавляет скрытое поле `<input type="hidden">` с текущим значением. Свойство `id` применяется к значению (в режиме показа) и к полю ввода (в режиме редактирования), чтобы с ними можно было связать `<label htmlFor>`.

## Переопределение

Компонент `<QuantitySelector>` является составным и реализован при помощи следующих компонентов:

- `<Container>` — корневой элемент с ролью `group`; получает атрибуты, переданные в `<QuantitySelector>`, `ref`, `data-layout`, `data-disabled` и `data-readonly`
- `<DecreaseButton>` — кнопка «−»
- `<Value>` — отображаемое значение с ролью `spinbutton`
- `<Input>` — поле ввода в режиме редактирования
- `<IncreaseButton>` — кнопка «+»
- `<LiveRegion>` — скрытая область `aria-live`

Используйте свойство `overrides`, чтобы переопределить один или несколько компонентов. Проще всего расширить стандартный компонент с помощью `styled`. Создавайте переопределения один раз — вне компонента, а не при рендере: иначе части будут создаваться заново и поле ввода потеряет фокус.

_Пример использования:_ кнопки-кружки цвета акцента, скруглённая рамка и более широкое значение.

```tsx
import styled from '@emotion/styled';
import QuantitySelector from '@via-profit/ui-kit/QuantitySelector';
import QuantitySelectorContainer from '@via-profit/ui-kit/QuantitySelector/QuantitySelectorContainer';
import QuantitySelectorDecreaseButton from '@via-profit/ui-kit/QuantitySelector/QuantitySelectorDecreaseButton';
import QuantitySelectorIncreaseButton from '@via-profit/ui-kit/QuantitySelector/QuantitySelectorIncreaseButton';
import QuantitySelectorValue from '@via-profit/ui-kit/QuantitySelector/QuantitySelectorValue';

const Container = styled(QuantitySelectorContainer)`
  border-color: #0b6bcb;
  border-radius: 1.5em;
  padding: 0.2em;
`;

const DecreaseButton = styled(QuantitySelectorDecreaseButton)`
  border-radius: 50%;
  background-color: #0b6bcb;
  color: #fff;
`;

const IncreaseButton = styled(QuantitySelectorIncreaseButton)`
  border-radius: 50%;
  background-color: #0b6bcb;
  color: #fff;
`;

const Value = styled(QuantitySelectorValue)`
  min-width: 4em;
  font-weight: 700;
`;

// Created once, outside of the component
const overrides = { Container, DecreaseButton, IncreaseButton, Value };

const Example: React.FC = () => (
  <QuantitySelector defaultValue={5} min={0} max={10} overrides={overrides} aria-label="Количество" />
);
```

<ExampleQuantitySelectorOverrides />

## Свойства

Помимо перечисленных ниже, `<QuantitySelector>` принимает атрибуты элемента `<div>` и передаёт их корневому элементу, кроме `id` и `name` — они относятся к значению и скрытому полю. `className` и `style` применяются к корневому элементу. `ref` указывает на корневой элемент.

### `value`
Значение контролируемого компонента. Передавайте вместе с `onChange`.
- Тип: `number`
- По умолчанию: `undefined`
- Обязательное: нет

### `defaultValue`
Начальное значение неконтролируемого компонента.
- Тип: `number`
- По умолчанию: `1` в пределах `min` и `max`
- Обязательное: нет

### `min`
Минимальное значение.
- Тип: `number`
- По умолчанию: `0`
- Обязательное: нет

### `max`
Максимальное значение. По умолчанию верхняя граница не ограничена.
- Тип: `number`
- По умолчанию: `Infinity`
- Обязательное: нет

### `step`
Шаг изменения кнопками, стрелками и колесом. Должен быть больше нуля.
- Тип: `number`
- По умолчанию: `1`
- Обязательное: нет

### `largeStep`
Шаг `Shift+Arrow`, `PageUp` и `PageDown`.
- Тип: `number`
- По умолчанию: `10 * step`
- Обязательное: нет

### `smallStep`
Шаг `Alt+Arrow`.
- Тип: `number`
- По умолчанию: `step / 10`
- Обязательное: нет

### `snapOnStep`
Если `true`, значение приводится к ближайшему шагу от `min` при подтверждении ввода и при внешнем обновлении контролируемого `value`.
- Тип: `boolean`
- По умолчанию: `false`
- Обязательное: нет

### `changeOnWheel`
Если `true`, колесо мыши меняет значение на `step`, пока компонент в фокусе.
- Тип: `boolean`
- По умолчанию: `false`
- Обязательное: нет

### `layout`
Визуальный порядок частей. DOM-порядок не меняется.
- Тип: `'center' | 'value-left' | 'value-right'`
- По умолчанию: `'center'`
- Обязательное: нет

### `onChange`
Вызывается при каждом изменении значения.
- Тип: `(value: number) => void`
- По умолчанию: `undefined`
- Обязательное: нет

### `onChangeCommit`
Вызывается по завершении взаимодействия: после отпускания кнопки, подтверждения ввода, шага с клавиатуры или колеса.
- Тип: `(value: number) => void`
- По умолчанию: `undefined`
- Обязательное: нет

### `disabled`
Отключает компонент целиком.
- Тип: `boolean`
- По умолчанию: `false`
- Обязательное: нет

### `readOnly`
Запрещает изменение, сохраняя фокус и копирование значения.
- Тип: `boolean`
- По умолчанию: `false`
- Обязательное: нет

### `size`
Размер компонента по шкале ui-kit.
- Тип: `'small' | 'medium' | 'large'`
- По умолчанию: `'medium'`
- Обязательное: нет

### `longPressDelay`
Задержка до начала автоизменения при удержании кнопки, мс.
- Тип: `number`
- По умолчанию: `450`
- Обязательное: нет

### `longPressInterval`
Начальный интервал между шагами удержания, мс.
- Тип: `number`
- По умолчанию: `300`
- Обязательное: нет

### `longPressMinInterval`
Минимальный интервал между шагами удержания, мс.
- Тип: `number`
- По умолчанию: `40`
- Обязательное: нет

### `longPressAcceleration`
Коэффициент ускорения шагов удержания: `0 < k < 1`.
- Тип: `number`
- По умолчанию: `0.85`
- Обязательное: нет

### `formatOptions`
Параметры `Intl.NumberFormat` для отображаемого значения и `aria-valuetext`.
- Тип: `Intl.NumberFormatOptions`
- По умолчанию: `undefined`
- Обязательное: нет

### `aria-label`
Доступное имя группы и значения. Если не указано, берётся `messages.quantity` из `UiMessagesProvider`.
- Тип: `string`
- По умолчанию: `'Quantity'`
- Обязательное: нет

### `aria-labelledby`
`id` элемента с подписью группы.
- Тип: `string`
- По умолчанию: `undefined`
- Обязательное: нет

### `increaseButtonLabel`
Доступное имя кнопки «+». Если не указано, берётся `messages.increase` из `UiMessagesProvider`.
- Тип: `string`
- По умолчанию: `'Increase'`
- Обязательное: нет

### `decreaseButtonLabel`
Доступное имя кнопки «−». Если не указано, берётся `messages.decrease` из `UiMessagesProvider`.
- Тип: `string`
- По умолчанию: `'Decrease'`
- Обязательное: нет

### `id`
`id` значения и поля ввода для связи с `<label htmlFor>`.
- Тип: `string`
- По умолчанию: `undefined`
- Обязательное: нет

### `name`
Имя скрытого поля со значением для отправки в форме.
- Тип: `string`
- По умолчанию: `undefined`
- Обязательное: нет

### `overrides`
Объект для переопределения составных компонентов. Подробнее в разделе [Переопределение](#переопределение).
- Тип: `QuantitySelectorOverrides`
- По умолчанию: `undefined`
- Обязательное: нет
