import React from 'react';
import Button, { ButtonProps } from '../Button';
import Menu, { MenuItem, MenuItemProps, MenuOverrides, AnchorPos } from '../Menu';
import styled from '../ThemeProvider/styled';
import useOpenState, { OpenStateProps } from '../utils/useOpenState';

export interface ActionMenuItem<ID extends string = string> {
  readonly id: ID;
  readonly label: React.ReactNode;
  readonly icon?: React.ReactNode;
  readonly danger?: boolean;
  readonly disabled?: boolean;
  readonly separatorBefore?: boolean;
}
export interface ActionMenuOverrides extends MenuOverrides {
  readonly Trigger?: React.ComponentType<ButtonProps & React.RefAttributes<HTMLButtonElement>>;
  readonly Item?: React.ComponentType<MenuItemProps & React.RefAttributes<HTMLDivElement>>;
}
export type ActionMenuProps<ID extends string = string> = Omit<
  ButtonProps,
  'children' | 'overrides' | 'onSelect'
> &
  OpenStateProps & {
    readonly label: string;
    readonly items: readonly ActionMenuItem<ID>[];
    readonly onSelect: (id: ID) => void;
    readonly trigger?: React.ReactNode;
    readonly anchorPos?: AnchorPos;
    readonly overrides?: ActionMenuOverrides;
  };
export const ActionMenuTrigger = Button;
export const ActionMenuOption = styled(MenuItem)`
  &[data-danger='true'] {
    color: ${({ theme }) => theme.color.error.toString()};
  }
  &[aria-disabled='true'] {
    color: ${({ theme }) => theme.color.textDisabled.toString()};
    cursor: default;
  }
`;
/** trigger supplies the button content. Replace the button itself with overrides.Trigger. */
const ActionMenu = React.forwardRef(function ActionMenu<ID extends string>(
  props: ActionMenuProps<ID>,
  ref: React.ForwardedRef<HTMLButtonElement>,
) {
  const {
    label,
    items,
    onSelect,
    trigger,
    anchorPos = 'bottom-end',
    overrides = {},
    isOpen,
    defaultOpen,
    onOpenChange,
    disabled,
    onClick,
    onKeyDown,
    ...button
  } = props;
  const [open, request] = useOpenState({ isOpen, defaultOpen, onOpenChange });
  const [anchor, setAnchor] = React.useState<HTMLButtonElement | null>(null);
  React.useImperativeHandle(ref, () => anchor as HTMLButtonElement, [anchor]);
  const id = React.useId();
  const visible = open && !disabled && items.length > 0;
  const { Trigger = ActionMenuTrigger, Item = ActionMenuOption, ...menu } = overrides;
  const entries = React.useMemo(
    () => items.flatMap((item, i) => (i && item.separatorBefore ? [null, item] : [item])),
    [items],
  );

  return (
    <>
      <Trigger
        variant="plain"
        iconOnly={trigger == null}
        {...button}
        disabled={disabled || !items.length}
        ref={setAnchor}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={visible}
        aria-controls={visible ? id : undefined}
        onKeyDown={e => {
          onKeyDown?.(e);
          if (!e.defaultPrevented && e.key === 'ArrowDown') {
            e.preventDefault();
            request(true);
          }
        }}
        onClick={e => {
          onClick?.(e);
          if (!e.defaultPrevented) request(!open);
        }}
      >
        {trigger ?? '…'}
      </Trigger>
      <Menu<ActionMenuItem<ID> | null>
        mode="actions"
        listId={id}
        label={label}
        overrides={menu}
        isOpen={visible}
        items={entries}
        value={null}
        anchorElement={anchor}
        anchorPos={anchorPos}
        autoFlip
        isSeparator={item => item === null}
        isDisabled={item => !!item?.disabled}
        onSelectItem={item => {
          if (item && !item.disabled) onSelect(item.id);
        }}
        onRequestClose={() => request(false)}
      >
        {({ item }, itemProps) => {
          if (!item) return <></>;
          const { key: _key, ...rest } = itemProps;

          return (
            <Item
              {...rest}
              key={item.id}
              role="menuitem"
              startIcon={item.icon}
              data-danger={item.danger}
              aria-disabled={item.disabled || undefined}
            >
              {item.label}
            </Item>
          );
        }}
      </Menu>
    </>
  );
});
export default ActionMenu as <ID extends string = string>(
  props: ActionMenuProps<ID> & React.RefAttributes<HTMLButtonElement>,
) => React.ReactElement;
