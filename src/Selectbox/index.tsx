import { useUiMessages } from '../UiMessagesProvider';
import { useFormField, FormFieldHint, type FormFieldHintProps } from '../FormField/control';
import useOpenState, { type OpenStateProps } from '../utils/useOpenState';
import * as React from 'react';

import { GetOptionSelected, MenuRef, OnRequestClose, Value } from '../Menu';
import type { MenuItemProps } from '../Menu/MenuItem';
import SelectboxItem from '../Menu/MenuItem';
import Button, { SelectboxButtonProps } from './SelectboxButton';
import Spinner from '../LoadingIndicator/Spinner';
import Icon, { SelectboxChevronIconProps } from './SelectboxChevronIcon';
import { AnchorPos, PositionStrategy } from '../Popper';
import { mouseEventMap } from '../ClickOutside';
import Label, { TextFieldLabelProps } from '../TextField/TextFieldLabel';
import Asterisk, { TextFieldLabelAsteriskProps } from '../TextField/TextFieldLabelAsterisk';
import ErrorText, { TextFieldErrorTextProps } from '../TextField/TextFieldErrorText';
import ButtonWrapper, { SelectboxButtonWrapperProps } from './SelectboxButtonWrapper';
import Container, { SelectboxContainerProps } from './SelectboxContainer';
import SelectboxMenu from './SelectboxMenu';

export { SelectboxItem };
export interface SelectboxProps<T, Multiple extends boolean | undefined = undefined>
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'value' | 'onChange' | 'children' | 'defaultValue'
  > {
  /**
   * Array of values
   */
  readonly items: readonly T[];

  /**
   * The selected value (controlled mode). Pass it together with `onChange`
   */
  readonly value?: Value<T, Multiple>;

  /**
   * The initial selected value of the uncontrolled selectbox
   */
  readonly defaultValue?: Value<T, Multiple>;

  /**
   * Array of items. If will be array of objects or array of strings
   */
  readonly multiple?: Multiple;

  /**
   * Menu open state\
   * If `true` then menu is open, otherwise - closed
   */
  readonly isOpen?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: OpenStateProps['onOpenChange'];

  /**
   * Loading indicator visiblility\
   * If `true` then visible, otherwise - hidden
   */
  /**
   * Anchor position\
   * \
   * Default: `bottom-fill`
   */
  readonly anchorPos?: AnchorPos;
  readonly positionStrategy?: PositionStrategy;

  readonly autoFlip?: boolean;

  /**
   * Text field loading state\
   * If `true` then text field has been contained the loading indicator, otherwise - nop
   */
  readonly isLoading?: boolean;

  /**
   * If true then Selectbox will be filled in full width on horizontal
   */
  readonly fullWidth?: boolean;

  /**
   * If true then `errorText` value will be displayed under the TextField element
   */
  readonly error?: boolean;

  /**
   * If is true then the asterisk will be displayed in label\
   * If is ReactNode then ReactNode will be displayed in label
   */
  readonly requiredAsterisk?: boolean | React.ReactNode;

  /**
   * Text or ReactNode to show in error element\
   * Will be displayed only if the `error` property is true
   */
  readonly hint?: React.ReactNode;
  readonly errorText?: React.ReactNode;

  /**
   * Field label text or element
   */
  readonly label?: React.ReactNode;

  /**
   * End icon component
   */
  readonly endIcon?: React.ReactElement;

  /**
   * Start icon component
   */
  readonly startIcon?: React.ReactElement;
  /**
   * items render function
   */
  readonly children: Children<T>;

  /**
   * The function that will be called when an item is selected from the list
   */
  readonly onChange?: OnChange<T, Multiple>;

  /**
   * A function that transforms the selected item into a string
   * Example:
   * ```tsx
   * <Selectbox
   *   selectedItemToString={item => item.name} // item is {id: 1, name: 'Oleg'}
   *   ...
   * >
   *   ...
   * </Selectbox>
   * ```
   */
  readonly selectedItemToString: ItemToString<T, Multiple>;

  /**
   * Renders the button content for the selected value instead of `selectedItemToString`,
   * e.g. badges for the multiple selectbox.\
   * Not called when nothing is selected, `notSetLabel` is shown then.\
   * Do not render interactive elements (buttons, links): the content is placed inside a `<button>`
   * Example:
   * ```tsx
   * <Selectbox
   *   multiple
   *   renderValue={items => items.map(item => <Badge key={item.id}>{item.name}</Badge>)}
   *   ...
   * />
   * ```
   */
  readonly renderValue?: RenderValue<T, Multiple>;

  /**
   * A function that determines which of the elements is currently selected\
   * Example:
   * ```tsx
   * <Selectbox
   *   getOptionSelected={({ item, value }) => item.id === value.id}
   * >
   *   ...
   * </Selectbox>
   * ```
   */
  readonly getOptionSelected?: GetOptionSelected<T>;

  /**
   * The function that will be called at the moment when you want to close the selectbox
   */
  /** @deprecated Use onOpenChange instead. */
  readonly onRequestClose?: OnRequestClose;

  /**
   * The function that will be called at the moment when you want to open the selectbox
   */
  /** @deprecated Use onOpenChange instead. */
  readonly onRequestOpen?: (
    event:
      | React.KeyboardEvent<HTMLElement>
      | React.MouseEvent<HTMLElement>
      | React.FocusEvent<HTMLInputElement, Element>
      | React.ChangeEvent<HTMLInputElement>,
  ) => void;

  /**
   * The label that will be shown if there are no selected items
   */
  readonly notSetLabel?: string;

  /**
   * Overridable components map
   */
  readonly overrides?: SelectboxOverrides;
}

export interface SelectboxOverrides {
  /**
   * Container element
   */
  readonly Container?: React.ComponentType<
    SelectboxContainerProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Base element
   */
  readonly Button?: React.ComponentType<
    SelectboxButtonProps & React.RefAttributes<HTMLButtonElement>
  >;

  /**
   * Icon
   */
  // SVGProps already contain a legacy `ref`, it is replaced to keep the type usable
  readonly Icon?: React.ComponentType<
    Omit<SelectboxChevronIconProps, 'ref'> & React.RefAttributes<SVGSVGElement>
  >;

  /**
   * Component for display error text
   */
  readonly Hint?: React.ComponentType<FormFieldHintProps & React.RefAttributes<HTMLDivElement>>;
  readonly ErrorText?: React.ComponentType<
    TextFieldErrorTextProps & React.RefAttributes<HTMLDivElement>
  >;

  /**
   * label component
   */
  readonly Label?: React.ComponentType<TextFieldLabelProps & React.RefAttributes<HTMLLabelElement>>;

  /**
   * label asterisk component
   */
  readonly Asterisk?: React.ComponentType<
    TextFieldLabelAsteriskProps & React.RefAttributes<HTMLSpanElement>
  >;

  /**
   * button wrapper component
   */
  readonly ButtonWrapper?: React.ComponentType<
    SelectboxButtonWrapperProps & React.RefAttributes<HTMLDivElement>
  >;
}

export type Children<T> = (
  data: {
    item: T;
    index: number;
  },
  itemProps: MenuItemProps,
) => React.ReactNode;

export type ItemToString<T, Multiple extends boolean | undefined = undefined> = (
  item: Multiple extends undefined ? T : readonly T[],
) => string;

export type RenderValue<T, Multiple extends boolean | undefined = undefined> = (
  value: Multiple extends undefined ? T : readonly T[],
) => React.ReactNode;

export type OnChange<T, Multiple extends boolean | undefined = undefined> = (
  item: Value<T, Multiple>,
) => void;

const DEFAULT_OVERRIDES = {
  Button,
  Icon,
  Label,
  Asterisk,
  ErrorText,
  ButtonWrapper,
  Container,
} as const;

const Selectbox = React.forwardRef(
  <T, Multiple extends boolean | undefined = undefined>(
    props: SelectboxProps<T, Multiple>,
    ref: React.ForwardedRef<HTMLButtonElement>,
  ) => {
    const messages = useUiMessages();
    const {
      items,
      value,
      defaultValue,
      multiple,
      isOpen: openProp,
      defaultOpen,
      onOpenChange,
      isLoading = false,
      anchorPos = 'bottom-fill',
      fullWidth = false,
      children,
      onChange,
      selectedItemToString,
      renderValue,
      getOptionSelected,
      onRequestOpen: legacyOpen,
      onRequestClose: legacyClose,
      overrides,
      id,
      label,
      requiredAsterisk,
      error,
      errorText,
      hint,
      notSetLabel = messages.notSet,
      autoFlip = true,
      positionStrategy,
      ...nativeButtonProps
    } = props;
    const [isOpen, request] = useOpenState(
      { isOpen: openProp, defaultOpen, onOpenChange },
      Boolean(legacyOpen || legacyClose),
    );
    const onRequestOpen: NonNullable<SelectboxProps<T, Multiple>['onRequestOpen']> =
      React.useCallback(
        event => {
          legacyOpen?.(event);
          request(true);
        },
        [legacyOpen, request],
      );
    const onRequestClose: OnRequestClose = React.useCallback(
      event => {
        legacyClose?.(event);
        request(false);
      },
      [legacyClose, request],
    );

    const isControlled = typeof value !== 'undefined';
    const [internalValue, setInternalValue] = React.useState<Value<T, Multiple>>(
      () => defaultValue ?? ((multiple ? [] : null) as Value<T, Multiple>),
    );
    const currentValue = isControlled ? (value as Value<T, Multiple>) : internalValue;

    React.useEffect(() => {
      if (
        isControlled &&
        typeof onChange !== 'function' &&
        typeof process !== 'undefined' &&
        process.env?.NODE_ENV !== 'production'
      ) {
        console.warn(
          '[Selectbox] `value` is controlled, but `onChange` is not provided: the selection will not change the value',
        );
      }
    }, [isControlled, onChange]);

    const handleChange = React.useCallback(
      (nextValue: Value<T, Multiple>) => {
        if (!isControlled) {
          setInternalValue(nextValue);
        }

        onChange?.(nextValue);
      },
      [isControlled, onChange],
    );

    const menuRef = React.useRef<MenuRef | null>(null);
    const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);

    const overridesMap = React.useMemo(
      () => ({
        ...DEFAULT_OVERRIDES,
        ...overrides,
      }),
      [overrides],
    );

    // useId is stable between server and client renders
    const { inputID, hintID, errorTextID, hasHint, describedBy } = useFormField({
      id,
      hint,
      error,
      errorText,
      'aria-describedby': nativeButtonProps['aria-describedby'],
    });
    const Hint = overrides?.Hint ?? FormFieldHint;

    const renderButtonContent = React.useCallback((): React.ReactNode => {
      if (
        (!multiple && currentValue == null) ||
        (multiple && (currentValue as readonly T[]).length === 0)
      ) {
        return notSetLabel;
      }

      const selected = currentValue as Multiple extends undefined ? T : readonly T[];

      return typeof renderValue === 'function'
        ? renderValue(selected)
        : selectedItemToString(selected);
    }, [multiple, selectedItemToString, renderValue, currentValue, notSetLabel]);

    const handleButtonClick = React.useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        if (isOpen) {
          onRequestClose(event);
        } else {
          onRequestOpen(event);
        }
        nativeButtonProps.onClick?.(event);
      },
      [isOpen, nativeButtonProps, onRequestClose, onRequestOpen],
    );

    // As a native select, the arrows open the list; the list then takes the focus
    const handleButtonKeyDown = React.useCallback(
      (event: React.KeyboardEvent<HTMLButtonElement>) => {
        nativeButtonProps.onKeyDown?.(event);

        if (
          !isOpen &&
          !event.defaultPrevented &&
          (event.key === 'ArrowDown' || event.key === 'ArrowUp')
        ) {
          event.preventDefault();
          onRequestOpen(event);
        }
      },
      [isOpen, nativeButtonProps, onRequestOpen],
    );

    const setRefs = React.useCallback(
      (el: HTMLButtonElement | null) => {
        if (anchorElement !== el) {
          setAnchorElement(el);
        }
        if (typeof ref === 'function') {
          ref(el);
        } else if (ref) {
          ref.current = el;
        }
      },
      [anchorElement, ref],
    );

    const handleMouseDown = React.useCallback(
      (event: MouseEvent) => {
        let parentElem = event.target as Node;
        let needToClose = true;

        while (parentElem && 'parentNode' in parentElem) {
          if (parentElem === anchorElement || parentElem === menuRef.current?.getListElement()) {
            needToClose = false;
            break;
          }
          parentElem = parentElem.parentNode as Node;
        }

        if (needToClose) {
          onRequestClose(event);
        }
      },
      [onRequestClose, anchorElement],
    );

    React.useEffect(() => {
      // A closed selectbox has nothing to close
      if (!isOpen) {
        return undefined;
      }

      window.document.addEventListener(mouseEventMap.onMouseDown, handleMouseDown);

      return () => {
        window.document.removeEventListener(mouseEventMap.onMouseDown, handleMouseDown);
      };
    }, [handleMouseDown, isOpen]);

    const buttonProps = React.useMemo(
      () => ({
        fullWidth,
        error,
        isOpen,
        anchorPos,
        // The static indicator: the default one is an overlay over the nearest positioned ancestor
        endIcon: isLoading ? <Spinner size="1.2em" /> : <overridesMap.Icon isOpen={isOpen} />,
        ...nativeButtonProps,
      }),
      [fullWidth, error, isOpen, anchorPos, isLoading, overridesMap, nativeButtonProps],
    );

    const labelProps = React.useMemo(
      () => ({
        htmlFor: inputID,
        error,
      }),
      [inputID, error],
    );

    return (
      <overridesMap.Container style={fullWidth ? { width: '100%', minWidth: 0 } : undefined}>
        {label != null && (
          <overridesMap.Label {...labelProps}>
            {label}
            {requiredAsterisk != null && requiredAsterisk !== false && (
              <overridesMap.Asterisk>
                {typeof requiredAsterisk === 'boolean' ? '*' : requiredAsterisk}
              </overridesMap.Asterisk>
            )}
          </overridesMap.Label>
        )}
        <overridesMap.ButtonWrapper fullWidth={fullWidth} error={error} isOpen={isOpen}>
          <overridesMap.Button
            {...buttonProps}
            id={inputID}
            aria-haspopup="listbox"
            aria-expanded={isOpen && items.length > 0}
            aria-invalid={error ? true : nativeButtonProps['aria-invalid']}
            aria-describedby={describedBy}
            onClick={handleButtonClick}
            onKeyDown={handleButtonKeyDown}
            ref={setRefs}
          >
            {renderButtonContent()}
          </overridesMap.Button>
        </overridesMap.ButtonWrapper>
        {hasHint && <Hint id={hintID}>{hint}</Hint>}
        <overridesMap.ErrorText id={errorTextID} error={error}>
          {errorText}
        </overridesMap.ErrorText>

        <SelectboxMenu
          multiple={multiple}
          items={items}
          value={currentValue}
          isOpen={isOpen}
          anchorPos={anchorPos}
          positionStrategy={positionStrategy}
          autoFlip={autoFlip}
          alternativePlacements={['bottom-fill', 'top-fill']}
          anchorElement={anchorElement}
          getOptionSelected={getOptionSelected}
          onChange={handleChange}
          onRequestClose={onRequestClose}
          ref={menuRef}
        >
          {children}
        </SelectboxMenu>
      </overridesMap.Container>
    );
  },
);

Selectbox.displayName = 'Selectbox';

export default Selectbox as <T, Multiple extends boolean | undefined = undefined>(
  props: SelectboxProps<T, Multiple> & { ref?: React.ForwardedRef<HTMLButtonElement> },
) => React.JSX.Element;

export { default as SelectboxButton } from './SelectboxButton';
export * from './SelectboxButton';

export { default as SelectboxButtonWrapper } from './SelectboxButtonWrapper';
export * from './SelectboxButtonWrapper';

export { default as SelectboxMenu } from './SelectboxMenu';
export * from './SelectboxMenu';

export { default as SelectboxChevronIcon } from './SelectboxChevronIcon';
export * from './SelectboxChevronIcon';

export { default as SelectboxContainer } from './SelectboxContainer';
export * from './SelectboxContainer';
