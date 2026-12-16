import { useUiMessages } from '../UiMessagesProvider';
import useOpenState, { type OpenStateProps } from '../utils/useOpenState';
import React, { MouseEventHandler } from 'react';
import styled from '../ThemeProvider/styled';
import { css } from '@emotion/react';

import Calendar, {
  CalendarOverrides,
  WeekDayName,
  WeekNameLabelFormat,
  CalendarBadge,
  CalendarView,
  CalendarProps,
} from '../Calendar';
import Button from '../Button';
import Popper from '../Popper';
import ClickOutside from '../ClickOutside';
import MaskedField, { MaskedFieldProps } from '../MaskedField';
import type { TextFieldProps, TextFieldOverrides } from '../TextField';
import DatePickerIcon from './DatePickerIcon';
import useDatePickerFormat from './useDatePickerFormat';

export * from './useDatePickerFormat';

export type DatePickerProps = OpenStateProps &
  Omit<TextFieldProps, 'value' | 'onChange' | 'overrides' | 'defaultValue'> & {
    /**
     * The current date (controlled mode). Pass it together with `onChange`
     */
    readonly value?: Date | null;

    /**
     * The initial date of the uncontrolled date picker
     */
    readonly defaultValue?: Date | null;

    /**
     * Will be invoked when date would be changed.\
     * Receives `null` when the field was cleared
     */
    readonly onChange?: (date: Date | null) => void;
    /**
     * Date template, e.g. `dd.mm.yyyy` or `yyyy-mm-dd`.\
     * Every char of the template is one char of the field, so use the fixed width parts:
     * `dd` — day, `mm` — month, `yyyy` — year (`yy` — two digits of the year)
     */
    readonly template: string;

    /**
     * The label of the calendar button for screen readers and the tooltip.
     * Also the label of the calendar popup\
     * **Default:** `Choose date`
     */
    readonly calendarButtonTooltip?: string;

    /**
     * The label of the «previous» button of the calendar\
     * **Default:** `Previous`
     */
    readonly prevButtonLabel?: string;

    /**
     * The label of the «next» button of the calendar\
     * **Default:** `Next`
     */
    readonly nextButtonLabel?: string;

    /**
     * Minimum date limit
     */
    readonly minDate?: Date;

    /**
     * Maximum date limit
     */
    readonly maxDate?: Date;

    /**
     * calendar locale\
     * **Default:** `ru-RU`
     */
    readonly locale?: string;

    /**
     * The day the week starts from\
     * **Default:** `monday`
     */
    readonly weekStartDay?: WeekDayName;

    /**
     * Int weekday format\
     * **Default:** `short`
     */
    readonly weekDayLabelFormat?: WeekNameLabelFormat;

    /**
     * Display days with leading zero
     */
    readonly displayLeadingZero?: boolean;

    /**
     * Mark current day cell
     */
    readonly markToday?: boolean;

    /**
     * array of badges
     */
    readonly badges?: readonly CalendarBadge[];

    /**
     * Label for the Reset button. If label passed, then button will be rendered
     */
    readonly resetButtonLabel?: string;

    /**
     * Label for the Today button. If label passed, then button will be rendered
     */
    readonly todayButtonLabel?: string;

    /**
     * Heading
     */
    readonly heading?: React.ReactNode;

    /**
     * Subheading
     */
    readonly subheading?: React.ReactNode;

    /**
     * Initial name of the view
     */
    readonly view?: CalendarView;

    readonly views?: readonly CalendarView[];

    /**
     * Custom footer elements
     */
    readonly footer?: React.JSX.Element;

    /**
     * Overridable components map
     */
    readonly overrides?: CalendarOverrides & TextFieldOverrides;
  };

const StyledMaskedField = styled(MaskedField)`
  ${({ readOnly, disabled }) =>
    readOnly &&
    !disabled &&
    css`
      & input {
        cursor: pointer;
      }
    `}
`;

const DatePicker: React.FC<DatePickerProps> = props => {
  const messages = useUiMessages();
  const {
    value,
    defaultValue,
    isOpen: openProp,
    defaultOpen,
    onOpenChange,
    template,
    onChange,
    calendarButtonTooltip,
    readOnly,
    disabled,
    minDate: inputMinDate,
    maxDate: inputMaxDate,
    weekStartDay = 'monday',
    locale = 'ru-RU',
    badges = [],
    displayLeadingZero = false,
    resetButtonLabel,
    todayButtonLabel: todayButtonLabelProp,
    markToday,
    weekDayLabelFormat,
    heading,
    subheading,
    view,
    views,
    footer,
    overrides,
    prevButtonLabel,
    nextButtonLabel,
    inputRef: userInputRef,
    ...restInputProps
  } = props;

  const calendarLabel = calendarButtonTooltip ?? messages.chooseDate;

  // The default limits are created once, otherwise every render invalidates the memoized values
  const minDate = React.useMemo(
    () => inputMinDate ?? new Date(new Date().getFullYear() - 100, 0, 1, 0, 0, 0),
    [inputMinDate],
  );
  const maxDate = React.useMemo(
    () => inputMaxDate ?? new Date(new Date().getFullYear() + 100, 0, 1, 0, 0, 0),
    [inputMaxDate],
  );

  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const popperRef = React.useRef<HTMLDivElement | null>(null);

  const setInputRef = React.useCallback(
    (el: HTMLInputElement | null) => {
      inputRef.current = el;
      if (typeof userInputRef === 'function') {
        userInputRef(el);
      } else if (userInputRef) {
        userInputRef.current = el;
      }
    },
    [userInputRef],
  );

  const calendarOverrides = React.useMemo(() => {
    if (!overrides) {
      return undefined;
    }

    const {
      Input: _Input,
      ErrorText: _ErrorText,
      Hint: _Hint,
      IconWrapper: _IconWrapper,
      InputWrapper: _InputWrapper,
      Label: _Label,
      Asterisk: _Asterisk,
      Container: _Container,
      ...rest
    } = overrides;

    return rest as CalendarOverrides;
  }, [overrides]);

  const textFieldOverrides = React.useMemo((): TextFieldOverrides | undefined => {
    if (!overrides) {
      return undefined;
    }

    const { Input, ErrorText, Hint, IconWrapper, InputWrapper, Label, Asterisk, Container } =
      overrides;

    return { Input, ErrorText, Hint, IconWrapper, InputWrapper, Label, Asterisk, Container };
  }, [overrides]);

  const isControlled = typeof value !== 'undefined';
  const [currentValue, setCurrentValue] = React.useState<Date | null>(
    () => (isControlled ? value : defaultValue) ?? null,
  );
  const valueRef = React.useRef<Date | null | undefined>(value);

  // The uncontrolled picker owns its value: the external changes are ignored
  const commitValue = React.useCallback(
    (date: Date | null) => {
      if (!isControlled) {
        setCurrentValue(date);
      }

      onChange?.(date);
    },
    [isControlled, onChange],
  );
  const [textFieldRef, setTextFieldRef] = React.useState<HTMLDivElement | null>(null);
  const [isOpen, setOpen] = useOpenState({ isOpen: openProp, defaultOpen, onOpenChange });
  const { getMaskByTemplate, formatInputByTemplate, parseInputByTemplate } = useDatePickerFormat();

  React.useEffect(() => {
    if (!isControlled) {
      return;
    }

    const a = value;
    const b = valueRef.current;

    // null <-> date transitions must be detected too
    const isSameDay =
      a === b ||
      (a != null &&
        b != null &&
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate());

    if (!isSameDay) {
      valueRef.current = value;
      setCurrentValue(value ?? null);
    }
  }, [isControlled, value]);

  const isGreaterThanMinDate = React.useCallback(
    (date: Date): boolean => {
      const a = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate(), 0, 0, 0, 0);
      const b = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);

      return b.getTime() >= a.getTime();
    },
    [minDate],
  );

  const isLessThanMaxDate = React.useCallback(
    (date: Date): boolean => {
      const a = new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate(), 0, 0, 0, 0);
      const b = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);

      return b.getTime() <= a.getTime();
    },
    [maxDate],
  );

  const handleClick: MouseEventHandler<HTMLInputElement> = React.useCallback(() => {
    if (readOnly) {
      setOpen(!isOpen);
    }
  }, [readOnly, isOpen, setOpen]);

  // The keyboard focus goes to the calendar when it is opened: the selected day, today or the first one
  React.useEffect(() => {
    if (!isOpen) return undefined;

    const frame = requestAnimationFrame(() => {
      popperRef.current?.querySelector<HTMLElement>('[data-date][tabindex="0"]')?.focus();
    });

    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  const close = React.useCallback(() => {
    setOpen(false);
    // Back to the field, so the keyboard user continues from the same place
    (readOnly ? inputRef.current : (buttonRef.current ?? inputRef.current))?.focus({
      preventScroll: true,
    });
  }, [readOnly, setOpen]);

  const handlePopperKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        close();
      }
    },
    [close],
  );

  const endIcon = React.useMemo(
    () => (
      <Button
        ref={buttonRef}
        disabled={disabled}
        iconOnly
        variant="plain"
        type="button"
        onClick={() => setOpen(!isOpen)}
        title={calendarLabel}
        aria-label={calendarLabel}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <DatePickerIcon />
      </Button>
    ),
    [calendarLabel, disabled, isOpen, setOpen],
  );

  const handleChange: NonNullable<MaskedFieldProps['onChange']> = React.useCallback(
    ({ isValid, text }) => {
      // The field was cleared: the date is reset
      if (text.trim() === '') {
        if (currentValue !== null) {
          commitValue(null);
        }

        return;
      }

      if (isValid) {
        const parsedDate = parseInputByTemplate(text, template);

        // Trying to parse the input date value
        if (parsedDate instanceof Date && !isNaN(parsedDate.getTime())) {
          // if the date satisfies the restrictions
          if (isGreaterThanMinDate(parsedDate) && isLessThanMaxDate(parsedDate)) {
            commitValue(parsedDate);

            // if the date violates the restrictions
          } else {
            // Clamp to minDate when the parsed date is earlier
            if (!isGreaterThanMinDate(parsedDate)) {
              commitValue(minDate);
            }

            // Clamp to maxDate when the parsed date is later
            if (!isLessThanMaxDate(parsedDate)) {
              commitValue(maxDate);
            }
          }
        }
      }
    },
    [
      currentValue,
      isGreaterThanMinDate,
      isLessThanMaxDate,
      maxDate,
      minDate,
      commitValue,
      parseInputByTemplate,
      template,
    ],
  );

  const calendarChange: CalendarProps['onChange'] = React.useCallback(
    date => {
      // null comes from the «Reset» button of the calendar
      commitValue(date ?? null);
      setOpen(false);
      inputRef.current?.focus();
    },
    [commitValue, setOpen],
  );

  return (
    <>
      <StyledMaskedField
        onClick={handleClick}
        disabled={disabled}
        mask={getMaskByTemplate(template)}
        ref={setTextFieldRef}
        readOnly={readOnly}
        endIcon={endIcon}
        {...restInputProps}
        inputRef={setInputRef}
        value={currentValue ? formatInputByTemplate(currentValue, template) : ''}
        onChange={handleChange}
        overrides={textFieldOverrides}
      />

      {/* The field opens/closes the calendar itself, so the clicks on it are not the outside clicks */}
      <ClickOutside
        onOutsideClick={() => setOpen(false)}
        mouseEvent="onMouseDown"
        ignoreElements={[textFieldRef]}
      >
        <Popper
          ref={popperRef}
          isOpen={isOpen}
          anchorElement={textFieldRef}
          role="dialog"
          aria-label={calendarLabel}
          onKeyDown={handlePopperKeyDown}
        >
          <Calendar
            minDate={minDate}
            maxDate={maxDate}
            weekStartDay={weekStartDay}
            locale={locale}
            badges={badges}
            displayLeadingZero={displayLeadingZero}
            resetButtonLabel={resetButtonLabel}
            todayButtonLabel={todayButtonLabelProp}
            markToday={markToday}
            weekDayLabelFormat={weekDayLabelFormat}
            heading={heading}
            subheading={subheading}
            view={view}
            views={views}
            footer={footer}
            prevButtonLabel={prevButtonLabel}
            nextButtonLabel={nextButtonLabel}
            value={currentValue}
            onChange={calendarChange}
            overrides={calendarOverrides}
          />
        </Popper>
      </ClickOutside>
    </>
  );
};

export default DatePicker;

export { default as DatePickerIcon } from './DatePickerIcon';
