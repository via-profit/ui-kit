import React from 'react';
import Calendar, { CalendarOverrides, CalendarValue, WeekDayName } from '../Calendar';
import Icon from '../DatePicker/DatePickerIcon';
import TextField, { TextFieldProps, TextFieldOverrides } from '../TextField';
import Popover, { PopoverOverrides } from '../Popover';
import Button, { ButtonProps } from '../Button';
import useOpenState, { OpenStateProps } from '../utils/useOpenState';
import { useUiMessages } from '../UiMessagesProvider';
import styled from '../ThemeProvider/styled';

export type DateRange = [Date | null, Date | null] | null;
export interface QuickRange {
  /** Provide a unique key for presets that share dates and a non-text label. */
  readonly id?: string;
  readonly label: React.ReactNode;
  readonly value: DateRange;
}
export const DateRangePanel = styled.div`
  display: flex;
  flex-direction: column;
  max-width: 100%;
  max-height: 80vh;
  overflow: auto;
`;
export const DateRangeActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-wrap: wrap;
  max-width: 18em;
  box-sizing: border-box;
  padding: ${({ theme }) => theme.spacing.sm};
`;
export { TextField as DateRangeField, Icon as DateRangeIcon, Button as DateRangeButton };
export interface DateRangePickerOverrides {
  readonly Field?: React.ComponentType<TextFieldProps & React.RefAttributes<HTMLDivElement>>;
  readonly Icon?: typeof Icon;
  readonly Button?: React.ComponentType<ButtonProps & React.RefAttributes<HTMLButtonElement>>;
  readonly Panel?: React.ComponentType<React.HTMLAttributes<HTMLDivElement>>;
  readonly Actions?: React.ComponentType<React.HTMLAttributes<HTMLDivElement>>;
  readonly Calendar?: CalendarOverrides;
  readonly Popover?: PopoverOverrides;
  readonly TextField?: TextFieldOverrides;
}
export type DateRangePickerProps = Omit<
  TextFieldProps,
  'onChange' | 'value' | 'defaultValue' | 'overrides' | 'endIcon' | 'readOnly'
> &
  OpenStateProps & {
    readonly value?: DateRange;
    readonly defaultValue?: DateRange;
    readonly onChange?: (value: DateRange) => void;
    readonly quickRanges?: readonly QuickRange[];
    readonly minDate?: Date;
    readonly maxDate?: Date;
    readonly weekStartDay?: WeekDayName;
    readonly locale?: string;
    readonly resetButtonLabel?: string;
    readonly todayButtonLabel?: string;
    readonly calendarButtonTooltip?: string;
    readonly formatValue?: (value: DateRange) => string;
    readonly overrides?: DateRangePickerOverrides;
  };
const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const normalize = (value: DateRange): DateRange => {
  if (!value) return null;
  const [start, end] = value;
  if (!start && !end) return null;

  return start && end && start > end ? [end, start] : value;
};
/** Uses local calendar days. Only a completed selection or an explicit action commits a value.
 * Either boundary may be omitted in a controlled value or quick range. */
const DateRangePicker = React.forwardRef<HTMLDivElement, DateRangePickerProps>(
  function DateRangePicker(props, ref) {
    const messages = useUiMessages();
    const {
      value,
      defaultValue = null,
      onChange,
      quickRanges = [],
      minDate,
      maxDate,
      weekStartDay,
      locale = 'ru-RU',
      resetButtonLabel = messages.reset,
      todayButtonLabel = messages.today,
      calendarButtonTooltip = messages.chooseRange,
      formatValue,
      overrides = {},
      isOpen,
      defaultOpen,
      onOpenChange,
      disabled,
      onKeyDown,
      onClick,
      inputRef,
      ...field
    } = props;
    const {
      Field = TextField,
      Panel = DateRangePanel,
      Actions = DateRangeActions,
      Button: Action = Button,
      Icon: CalendarIcon = Icon,
    } = overrides;
    const [open, request] = useOpenState({ isOpen, defaultOpen, onOpenChange });
    const visible = open && !disabled;
    const [internal, setInternal] = React.useState(defaultValue);
    const selected = normalize(value === undefined ? internal : value);
    const [from, to] = selected ?? [null, null];
    const [draft, setDraft] = React.useState<Date | null>(null);
    const [anchor, setAnchor] = React.useState<HTMLDivElement | null>(null);
    React.useImperativeHandle(ref, () => anchor as HTMLDivElement, [anchor]);
    const input = React.useRef<HTMLInputElement | null>(null);
    const setInput = React.useCallback(
      (node: HTMLInputElement | null) => {
        input.current = node;
        if (typeof inputRef === 'function') inputRef(node);
        else if (inputRef) inputRef.current = node;
      },
      [inputRef],
    );
    const id = React.useId();
    const popup = React.useRef<HTMLDivElement | null>(null);
    const startTime = from?.getTime(),
      endTime = to?.getTime();
    React.useEffect(() => {
      setDraft(null);
    }, [visible, startTime, endTime]);
    React.useEffect(() => {
      if (!visible || !anchor) return undefined;
      const frame = requestAnimationFrame(() =>
        popup.current?.querySelector<HTMLElement>('[data-date][tabindex="0"]')?.focus(),
      );

      return () => cancelAnimationFrame(frame);
    }, [visible, anchor]);
    const format = new Intl.DateTimeFormat(locale);
    const text = formatValue
      ? formatValue(selected)
      : selected
        ? (from ? format.format(from) : '…') + ' – ' + (to ? format.format(to) : '…')
        : '';
    const permitted = (range: DateRange) =>
      !range ||
      range.every(
        date =>
          !date ||
          ((!minDate || day(date) >= day(minDate)) && (!maxDate || day(date) <= day(maxDate))),
      );
    const close = (restore: boolean) => {
      request(false);
      if (restore) input.current?.focus({ preventScroll: true });
    };
    const commit = (next: DateRange) => {
      if (!permitted(next)) return;
      const result = normalize(next);
      if (value === undefined) setInternal(result);
      setDraft(null);
      onChange?.(result);
      close(true);
    };
    const boundary = from ?? to;
    const calendarValue: CalendarValue<true> = draft
      ? [draft, null]
      : boundary
        ? [boundary, to ?? boundary]
        : null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const trigger = {
      'aria-controls': visible ? id : undefined,
      'aria-expanded': visible,
      'aria-haspopup': 'dialog' as const,
    };

    return (
      <>
        <Field
          {...field}
          {...trigger}
          ref={setAnchor}
          overrides={overrides.TextField}
          inputRef={setInput}
          disabled={disabled}
          readOnly
          value={text}
          onClick={event => {
            onClick?.(event);
            if (!event.defaultPrevented && !disabled) request(!visible);
          }}
          onKeyDown={event => {
            onKeyDown?.(event);
            if (!event.defaultPrevented && ['Enter', ' ', 'ArrowDown'].includes(event.key)) {
              event.preventDefault();
              request(true);
            }
          }}
          endIcon={
            <Action
              {...trigger}
              type="button"
              iconOnly
              variant="plain"
              aria-label={calendarButtonTooltip}
              disabled={disabled}
              onClick={() => request(!visible)}
            >
              <CalendarIcon />
            </Action>
          }
        />
        <Popover
          noPadding
          role="dialog"
          label={calendarButtonTooltip}
          id={id}
          anchorElement={anchor}
          isOpen={visible}
          onRequestClose={event => close(event instanceof KeyboardEvent)}
          overrides={overrides.Popover}
          anchorPos="bottom-start"
          ref={popup}
        >
          <Panel>
            <Calendar
              range
              locale={locale}
              minDate={minDate}
              maxDate={maxDate}
              weekStartDay={weekStartDay}
              value={calendarValue}
              overrides={overrides.Calendar}
              onChange={next => {
                if (next && !next[1]) setDraft(next[0]);
                else commit(next);
              }}
            />
            <Actions>
              {quickRanges.map(({ id: presetId, label, value: range }) => (
                <Action
                  type="button"
                  variant="plain"
                  key={
                    presetId ??
                    [
                      range?.[0]?.getTime(),
                      range?.[1]?.getTime(),
                      typeof label === 'string' ? label : '',
                    ].join(':')
                  }
                  disabled={!permitted(range)}
                  onClick={() => commit(range)}
                >
                  {label}
                </Action>
              ))}
              <Action
                type="button"
                variant="plain"
                disabled={!permitted([today, today])}
                onClick={() => commit([today, today])}
              >
                {todayButtonLabel}
              </Action>
              <Action type="button" variant="plain" onClick={() => commit(null)}>
                {resetButtonLabel}
              </Action>
            </Actions>
          </Panel>
        </Popover>
      </>
    );
  },
);
export default DateRangePicker;
