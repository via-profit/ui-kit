import React from 'react';

import { useUiMessages } from '../UiMessagesProvider';
import Container, {
  QuantitySelectorContainerProps,
  QuantitySelectorLayout,
  QuantitySelectorSize,
} from './QuantitySelectorContainer';
import DecreaseButton from './QuantitySelectorDecreaseButton';
import IncreaseButton from './QuantitySelectorIncreaseButton';
import { QuantitySelectorButtonProps } from './QuantitySelectorButton';
import Value, { QuantitySelectorValueProps } from './QuantitySelectorValue';
import Input, { QuantitySelectorInputProps } from './QuantitySelectorInput';
import LiveRegion, { QuantitySelectorLiveRegionProps } from './QuantitySelectorLiveRegion';
import useLongPress from './useLongPress';
import useKeyboardStep from './useKeyboardStep';
import {
  addStep,
  clamp,
  createFormatter,
  isAllowedDraft,
  isDev,
  normalizeValue,
  parseDraft,
  type QuantitySelectorConfig,
} from './utils';

export * from './QuantitySelectorContainer';
export * from './QuantitySelectorButton';
export * from './QuantitySelectorDecreaseButton';
export * from './QuantitySelectorIncreaseButton';
export * from './QuantitySelectorValue';
export * from './QuantitySelectorInput';
export * from './QuantitySelectorLiveRegion';

export interface QuantitySelectorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children'> {
  /**
   * The value of the controlled selector. Pass it together with `onChange`
   * Default: undefined
   */
  readonly value?: number;

  /**
   * The initial value of the uncontrolled selector. By default it is `1` within `[min, max]`
   */
  readonly defaultValue?: number;

  /**
   * The minimum value
   * Default: `0`
   */
  readonly min?: number;

  /**
   * The maximum value. The default is `Infinity`: the upper bound is open
   */
  readonly max?: number;

  /**
   * The step of the buttons, the arrow keys and the mouse wheel. It must be greater than zero
   * Default: `1`
   */
  readonly step?: number;

  /**
   * The step of Shift+Arrow, PageUp and PageDown
   * Default: `10 * step`
   */
  readonly largeStep?: number;

  /**
   * The step of Alt+Arrow
   * Default: `step / 10`
   */
  readonly smallStep?: number;

  /**
   * Snaps every value to the nearest step counted from `min`. Applied on input commit and to the
   * controlled `value`; the corrected controlled value is passed to `onChange`
   * Default: false
   */
  readonly snapOnStep?: boolean;

  /**
   * The mouse wheel changes the value by `step` while the selector holds the focus
   * Default: false
   */
  readonly changeOnWheel?: boolean;

  /**
   * The visual order of the parts. The DOM order is always [−] [value] [+]:
   * `center` — centered value, `value-left` — value, then the buttons, `value-right` — the buttons, then the value
   * Default: `center`
   */
  readonly layout?: QuantitySelectorLayout;

  /**
   * Called on every change of the value: a click, a long press step, a keyboard shortcut, the wheel
   * or the manual input
   */
  readonly onChange?: (value: number) => void;

  /**
   * Called once the interaction is finished: on the pointer release after a click or a long press,
   * on the input commit, and after a keyboard or wheel step. Use it for the requests to the server
   */
  readonly onChangeCommit?: (value: number) => void;

  /**
   * Disables the whole selector: the buttons are disabled and the value is not focusable
   * Default: false
   */
  readonly disabled?: boolean;

  /**
   * Forbids the changes: the value stays focusable and selectable for copying
   * Default: false
   */
  readonly readOnly?: boolean;

  /**
   * The size of the control. The buttons keep the touch target of the theme (`theme.sizes.touch`)
   * Default: `medium`
   */
  readonly size?: QuantitySelectorSize;

  /**
   * The delay before the auto change starts on a held button, ms
   * Default: `450`
   */
  readonly longPressDelay?: number;

  /**
   * The initial interval between the long press steps, ms
   * Default: `300`
   */
  readonly longPressInterval?: number;

  /**
   * The minimal interval between the long press steps, ms
   * Default: `40`
   */
  readonly longPressMinInterval?: number;

  /**
   * The interval multiplier of the long press speed-up: `0 < k < 1`
   * Default: `0.85`
   */
  readonly longPressAcceleration?: number;

  /**
   * The formatting of the displayed value and `aria-valuetext`, e.g. thousands separators.
   * The input and the logic work with the raw number
   */
  readonly formatOptions?: Intl.NumberFormatOptions;

  /**
   * The accessible name of the increase button
   * Default: `messages.increase` of `UiMessagesProvider`, `Increase`
   */
  readonly increaseButtonLabel?: string;

  /**
   * The accessible name of the decrease button
   * Default: `messages.decrease` of `UiMessagesProvider`, `Decrease`
   */
  readonly decreaseButtonLabel?: string;

  /**
   * The name of the hidden input with the value for the form submission
   */
  readonly name?: string;

  /**
   * Overridable components map
   */
  readonly overrides?: QuantitySelectorOverrides;
}

export interface QuantitySelectorOverrides {
  /**
   * The root element with the `group` role. It receives the native attributes and `ref`
   */
  readonly Container?: React.ComponentType<
    QuantitySelectorContainerProps & React.RefAttributes<HTMLDivElement>
  >;

  /**
   * The decrease button
   */
  readonly DecreaseButton?: React.ComponentType<
    QuantitySelectorButtonProps & React.RefAttributes<HTMLButtonElement>
  >;

  /**
   * The increase button
   */
  readonly IncreaseButton?: React.ComponentType<
    QuantitySelectorButtonProps & React.RefAttributes<HTMLButtonElement>
  >;

  /**
   * The displayed value with the `spinbutton` role
   */
  readonly Value?: React.ComponentType<
    QuantitySelectorValueProps & React.RefAttributes<HTMLSpanElement>
  >;

  /**
   * The input of the manual edit mode
   */
  readonly Input?: React.ComponentType<
    QuantitySelectorInputProps & React.RefAttributes<HTMLInputElement>
  >;

  /**
   * The visually hidden `aria-live` region that announces the final value
   */
  readonly LiveRegion?: React.ComponentType<
    QuantitySelectorLiveRegionProps & React.RefAttributes<HTMLSpanElement>
  >;
}

const QuantitySelector = React.forwardRef<HTMLDivElement, QuantitySelectorProps>((props, ref) => {
  const messages = useUiMessages();
  const {
    value: valueProp,
    defaultValue,
    min: minProp = 0,
    max: maxProp = Infinity,
    step: stepProp = 1,
    largeStep: largeStepProp,
    smallStep: smallStepProp,
    snapOnStep = false,
    changeOnWheel = false,
    layout = 'center',
    onChange,
    onChangeCommit,
    disabled = false,
    readOnly = false,
    size = 'medium',
    longPressDelay: longPressDelayProp = 450,
    longPressInterval: longPressIntervalProp = 300,
    longPressMinInterval: longPressMinIntervalProp = 40,
    longPressAcceleration: longPressAccelerationProp = 0.85,
    formatOptions,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledby,
    id,
    name,
    increaseButtonLabel,
    decreaseButtonLabel,
    overrides,
    ...nativeProps
  } = props;

  // The invalid props fall back to the safe values and do not break the component
  const minValue = Number.isFinite(minProp) ? minProp : 0;
  const maxCandidate = typeof maxProp === 'number' ? maxProp : Infinity;
  const maxValueRaw = Number.isNaN(maxCandidate) ? Infinity : maxCandidate;
  const hasInvalidBounds = minValue > maxValueRaw;
  const maxValue = hasInvalidBounds ? minValue : maxValueRaw;

  const stepValue = Number.isFinite(stepProp) && stepProp > 0 ? stepProp : 1;
  const largeStepValue =
    typeof largeStepProp === 'undefined'
      ? stepValue * 10
      : Number.isFinite(largeStepProp) && largeStepProp > 0
        ? largeStepProp
        : stepValue * 10;
  const smallStepValue =
    typeof smallStepProp === 'undefined'
      ? stepValue / 10
      : Number.isFinite(smallStepProp) && smallStepProp > 0
        ? smallStepProp
        : stepValue / 10;

  const longPressDelayValue =
    Number.isFinite(longPressDelayProp) && longPressDelayProp >= 0 ? longPressDelayProp : 450;
  const longPressIntervalValue =
    Number.isFinite(longPressIntervalProp) && longPressIntervalProp >= 0
      ? longPressIntervalProp
      : 300;
  const longPressMinIntervalValue =
    Number.isFinite(longPressMinIntervalProp) && longPressMinIntervalProp >= 0
      ? longPressMinIntervalProp
      : 40;
  const longPressAccelerationValue =
    Number.isFinite(longPressAccelerationProp) &&
    longPressAccelerationProp > 0 &&
    longPressAccelerationProp < 1
      ? longPressAccelerationProp
      : 0.85;

  React.useEffect(() => {
    if (!isDev()) {
      return;
    }

    if (hasInvalidBounds) {
      console.error(
        `[ui-kit] QuantitySelector: the property «min» (${minValue}) must not be greater than «max» (${maxValueRaw})`,
      );
    }
  }, [hasInvalidBounds, minValue, maxValueRaw]);

  React.useEffect(() => {
    if (!isDev()) {
      return;
    }

    if (!(Number.isFinite(stepProp) && stepProp > 0)) {
      console.warn(
        `[ui-kit] QuantitySelector: «step» must be greater than zero, got «${stepProp}»`,
      );
    }
  }, [stepProp]);

  React.useEffect(() => {
    if (!isDev() || typeof largeStepProp === 'undefined') {
      return;
    }

    if (!(Number.isFinite(largeStepProp) && largeStepProp > 0)) {
      console.warn(
        `[ui-kit] QuantitySelector: «largeStep» must be greater than zero, got «${largeStepProp}»`,
      );
    }
  }, [largeStepProp]);

  React.useEffect(() => {
    if (!isDev() || typeof smallStepProp === 'undefined') {
      return;
    }

    if (!(Number.isFinite(smallStepProp) && smallStepProp > 0)) {
      console.warn(
        `[ui-kit] QuantitySelector: «smallStep» must be greater than zero, got «${smallStepProp}»`,
      );
    }
  }, [smallStepProp]);

  React.useEffect(() => {
    if (!isDev()) {
      return;
    }

    if (
      !(
        Number.isFinite(longPressAccelerationProp) &&
        longPressAccelerationProp > 0 &&
        longPressAccelerationProp < 1
      )
    ) {
      console.warn(
        `[ui-kit] QuantitySelector: «longPressAcceleration» must be between 0 and 1, got «${longPressAccelerationProp}»`,
      );
    }
  }, [longPressAccelerationProp]);

  const config = React.useMemo<QuantitySelectorConfig>(
    () => ({ min: minValue, max: maxValue, step: stepValue, snapOnStep }),
    [minValue, maxValue, stepValue, snapOnStep],
  );

  const isControlled = typeof valueProp !== 'undefined';

  const [internalValue, setInternalValue] = React.useState(() =>
    normalizeValue(
      typeof defaultValue === 'number' && Number.isFinite(defaultValue)
        ? defaultValue
        : clamp(1, minValue, maxValue),
      config,
    ),
  );

  const sourceValue = isControlled ? valueProp : internalValue;
  const numericValue =
    typeof sourceValue === 'number' && Number.isFinite(sourceValue) ? sourceValue : minValue;
  const displayedValue = normalizeValue(numericValue, config);
  const currentValueRef = React.useRef(displayedValue);
  currentValueRef.current = displayedValue;

  // Warn once, not on every render
  const isControlledWithoutOnChange = isControlled && typeof onChange === 'undefined';
  React.useEffect(() => {
    if (isControlledWithoutOnChange) {
      console.error(
        'The property «onChange» should be passed with prop «value» to make component controlled',
      );
    }
  }, [isControlledWithoutOnChange]);

  // The controlled value may be out of the bounds or between the steps: show the corrected one
  // and pass it back to the owner, otherwise the owner and the selector would show different numbers
  const correctedControlledValue = isControlled && displayedValue !== valueProp;
  React.useEffect(() => {
    if (correctedControlledValue) {
      onChange?.(displayedValue);
    }
  }, [correctedControlledValue, displayedValue, onChange]);

  const format = React.useMemo(() => createFormatter(formatOptions), [formatOptions]);
  const formattedValue = format(displayedValue);

  const ariaLabel = ariaLabelProp ?? messages.quantity;
  const increaseLabel = increaseButtonLabel ?? messages.increase;
  const decreaseLabel = decreaseButtonLabel ?? messages.decrease;

  const [editing, setEditing] = React.useState(false);
  const editingRef = React.useRef(false);
  const [editWidth, setEditWidth] = React.useState<number | null>(null);
  const [draft, setDraftState] = React.useState('');
  const draftRef = React.useRef('');
  const valueRef = React.useRef<HTMLSpanElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const restoreFocusRef = React.useRef(false);

  const setDraft = React.useCallback((nextDraft: string) => {
    draftRef.current = nextDraft;
    setDraftState(nextDraft);
  }, []);

  const applyValue = React.useCallback(
    (rawNext: number, commit = false): boolean => {
      if (disabled || readOnly || !Number.isFinite(rawNext)) {
        return false;
      }

      const next = normalizeValue(rawNext, config);

      if (next === currentValueRef.current) {
        return false;
      }

      currentValueRef.current = next;

      if (!isControlled) {
        setInternalValue(next);
      }

      onChange?.(next);

      if (commit) {
        onChangeCommit?.(next);
      }

      return true;
    },
    [config, disabled, readOnly, isControlled, onChange, onChangeCommit],
  );

  const commitCurrentValue = React.useCallback(() => {
    onChangeCommit?.(currentValueRef.current);
  }, [onChangeCommit]);

  const stepByDirection = React.useCallback(
    (direction: 1 | -1): boolean =>
      applyValue(addStep(currentValueRef.current, direction * stepValue, minValue, stepValue)),
    [applyValue, stepValue, minValue],
  );

  const decreaseDisabled = disabled || readOnly || displayedValue <= minValue;
  const increaseDisabled =
    disabled || readOnly || (Number.isFinite(maxValue) && displayedValue >= maxValue);

  const decreaseLongPress = useLongPress({
    disabled: decreaseDisabled,
    delay: longPressDelayValue,
    interval: longPressIntervalValue,
    minInterval: longPressMinIntervalValue,
    acceleration: longPressAccelerationValue,
    onStep: () => stepByDirection(-1),
    onCommit: commitCurrentValue,
  });

  const increaseLongPress = useLongPress({
    disabled: increaseDisabled,
    delay: longPressDelayValue,
    interval: longPressIntervalValue,
    minInterval: longPressMinIntervalValue,
    acceleration: longPressAccelerationValue,
    onStep: () => stepByDirection(1),
    onCommit: commitCurrentValue,
  });

  const finishEditing = React.useCallback((restoreFocus: boolean) => {
    editingRef.current = false;
    setEditing(false);
    setEditWidth(null);

    if (restoreFocus) {
      restoreFocusRef.current = true;
    }
  }, []);

  const enterEditing = React.useCallback(() => {
    if (disabled || readOnly) {
      return;
    }

    // The input replaces the value in the same flex row: keep the measured width of the value
    // so the whole selector does not grow or shrink when the edit mode opens
    const valueElement = valueRef.current;
    const measuredWidth = valueElement?.getBoundingClientRect().width ?? 0;

    setEditWidth(measuredWidth > 0 ? measuredWidth : null);
    setDraft(String(currentValueRef.current));
    editingRef.current = true;
    setEditing(true);
  }, [disabled, readOnly, setDraft]);

  const commitEditing = React.useCallback(
    (restoreFocus: boolean) => {
      if (!editingRef.current) {
        return;
      }

      const parsed = parseDraft(draftRef.current);

      if (parsed !== null) {
        applyValue(parsed, true);
      }

      finishEditing(restoreFocus);
    },
    [applyValue, finishEditing],
  );

  const cancelEditing = React.useCallback(() => {
    if (!editingRef.current) {
      return;
    }

    finishEditing(true);
  }, [finishEditing]);

  const handleDraftChange = React.useCallback<React.ChangeEventHandler<HTMLInputElement>>(
    event => {
      const nextDraft = event.currentTarget.value;

      if (isAllowedDraft(nextDraft, minValue < 0)) {
        setDraft(nextDraft);

        return;
      }

      // The invalid characters are ignored: the input keeps the accepted draft
      event.currentTarget.value = draftRef.current;
    },
    [minValue, setDraft],
  );

  const handleInputKeyDown = React.useCallback<React.KeyboardEventHandler<HTMLInputElement>>(
    event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        event.stopPropagation();
        commitEditing(true);

        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        cancelEditing();
      }
    },
    [cancelEditing, commitEditing],
  );

  const handleInputBlur = React.useCallback(() => {
    if (!editingRef.current) {
      return;
    }

    commitEditing(false);
  }, [commitEditing]);

  const handleValueClick = React.useCallback(() => {
    enterEditing();
  }, [enterEditing]);

  const handleValueKeyDown = useKeyboardStep({
    disabled,
    readOnly,
    step: stepValue,
    largeStep: largeStepValue,
    smallStep: smallStepValue,
    min: minValue,
    max: maxValue,
    onStep: delta => {
      applyValue(addStep(currentValueRef.current, delta, minValue, stepValue), true);
    },
    onSet: target => {
      applyValue(target, true);
    },
    onEdit: enterEditing,
  });

  // The wheel must not scroll the page while it changes the value;
  // React registers the wheel listeners as passive, so the native one is used
  React.useEffect(() => {
    if (!changeOnWheel || editing || disabled || readOnly) {
      return undefined;
    }

    const node = valueRef.current;

    if (!node) {
      return undefined;
    }

    const handleWheel = (event: WheelEvent) => {
      const container = containerRef.current;

      // Only when the selector holds the focus: the page scroll stays free otherwise
      if (!container || !container.contains(document.activeElement) || event.deltaY === 0) {
        return;
      }

      const direction = event.deltaY < 0 ? 1 : -1;
      const next = normalizeValue(
        addStep(currentValueRef.current, direction * stepValue, minValue, stepValue),
        config,
      );

      if (next === currentValueRef.current) {
        return;
      }

      event.preventDefault();
      applyValue(next, true);
    };

    node.addEventListener('wheel', handleWheel, { passive: false });

    return () => node.removeEventListener('wheel', handleWheel);
  }, [changeOnWheel, editing, disabled, readOnly, stepValue, minValue, config, applyValue]);

  // The focus returns to the value after Enter and Escape; a blur keeps the focus where the user went
  React.useEffect(() => {
    if (!editing) {
      return undefined;
    }

    const input = inputRef.current;

    if (input) {
      input.focus({ preventScroll: true });
      input.select();
    }

    return undefined;
  }, [editing]);

  React.useEffect(() => {
    if (editing || !restoreFocusRef.current) {
      return undefined;
    }

    restoreFocusRef.current = false;
    valueRef.current?.focus({ preventScroll: true });

    return undefined;
  }, [editing]);

  // The disabled or read-only selector cannot stay in the edit mode
  React.useEffect(() => {
    if ((disabled || readOnly) && editingRef.current) {
      editingRef.current = false;
      restoreFocusRef.current = false;
      setEditWidth(null);
      setEditing(false);
    }
  }, [disabled, readOnly]);

  // The final value is announced once after the changes stop, not on every long press step
  const [announcement, setAnnouncement] = React.useState('');
  const announcedValueRef = React.useRef(displayedValue);
  React.useEffect(() => {
    if (announcedValueRef.current === displayedValue) {
      return undefined;
    }

    announcedValueRef.current = displayedValue;

    const timer = setTimeout(() => setAnnouncement(format(displayedValue)), 300);

    return () => clearTimeout(timer);
  }, [displayedValue, format]);

  React.useImperativeHandle(ref, () => containerRef.current as HTMLDivElement);

  const overridesMap = React.useMemo(
    () => ({
      Container: overrides?.Container || Container,
      DecreaseButton: overrides?.DecreaseButton || DecreaseButton,
      IncreaseButton: overrides?.IncreaseButton || IncreaseButton,
      Value: overrides?.Value || Value,
      Input: overrides?.Input || Input,
      LiveRegion: overrides?.LiveRegion || LiveRegion,
    }),
    [overrides],
  );

  const preventContextMenu = React.useCallback<React.MouseEventHandler<HTMLButtonElement>>(
    event => {
      event.preventDefault();
    },
    [],
  );

  return (
    <overridesMap.Container
      {...nativeProps}
      ref={containerRef}
      size={size}
      layout={layout}
      disabled={disabled}
      readOnly={readOnly}
      role="group"
      aria-label={ariaLabelledby ? undefined : ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-disabled={disabled || undefined}
    >
      <overridesMap.DecreaseButton
        size={size}
        disabled={decreaseDisabled}
        pressed={decreaseLongPress.pressed}
        data-quantity-selector-part="decrease"
        aria-label={decreaseLabel}
        onPointerDown={decreaseLongPress.onPointerDown}
        onPointerLeave={decreaseLongPress.onPointerLeave}
        onBlur={decreaseLongPress.onBlur}
        onKeyDown={decreaseLongPress.onKeyDown}
        onClick={decreaseLongPress.onClick}
        onContextMenu={preventContextMenu}
      />
      {editing ? (
        <overridesMap.Input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="numeric"
          enterKeyHint="done"
          autoComplete="off"
          spellCheck={false}
          value={draft}
          style={
            editWidth !== null ? { width: `${editWidth}px`, minWidth: `${editWidth}px` } : undefined
          }
          aria-label={ariaLabelledby ? undefined : ariaLabel}
          aria-labelledby={ariaLabelledby}
          data-quantity-selector-part="input"
          onChange={handleDraftChange}
          onKeyDown={handleInputKeyDown}
          onBlur={handleInputBlur}
        />
      ) : (
        <overridesMap.Value
          ref={valueRef}
          id={id}
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-label={ariaLabelledby ? undefined : ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-valuenow={displayedValue}
          aria-valuemin={minValue}
          aria-valuemax={Number.isFinite(maxValue) ? maxValue : undefined}
          aria-valuetext={formattedValue}
          aria-disabled={disabled || undefined}
          aria-readonly={readOnly || undefined}
          data-quantity-selector-part="value"
          size={size}
          disabled={disabled}
          readOnly={readOnly}
          onClick={handleValueClick}
          onKeyDown={handleValueKeyDown}
        >
          {formattedValue}
        </overridesMap.Value>
      )}
      <overridesMap.IncreaseButton
        size={size}
        disabled={increaseDisabled}
        pressed={increaseLongPress.pressed}
        data-quantity-selector-part="increase"
        aria-label={increaseLabel}
        onPointerDown={increaseLongPress.onPointerDown}
        onPointerLeave={increaseLongPress.onPointerLeave}
        onBlur={increaseLongPress.onBlur}
        onKeyDown={increaseLongPress.onKeyDown}
        onClick={increaseLongPress.onClick}
        onContextMenu={preventContextMenu}
      />
      {typeof name !== 'undefined' && name !== '' && (
        <input type="hidden" name={name} value={displayedValue} disabled={disabled} />
      )}
      <overridesMap.LiveRegion>{announcement}</overridesMap.LiveRegion>
    </overridesMap.Container>
  );
});

QuantitySelector.displayName = 'QuantitySelector';

export default React.memo(QuantitySelector);
