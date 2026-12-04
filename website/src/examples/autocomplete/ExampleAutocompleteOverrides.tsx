import React from 'react';
import Autocomplete, { AutocompleteItem, FilterItems } from '@via-profit/ui-kit/Autocomplete';
import type { TextFieldProps } from '@via-profit/ui-kit/TextField';
import PhoneField, { templates, usePhoneUtils } from '@via-profit/ui-kit/PhoneField';
import Highlighted from '@via-profit/ui-kit/Highlighted';
import { FormattedMessage } from 'react-intl';

const phones = [
  { country: 'RU', number: '9876543210', callingCode: '7', value: '+7 (987) 654-32-10' },
  { country: 'RU', number: '9196599997', callingCode: '7', value: '+7 (919) 659-99-97' },
  { country: 'KZ', number: '717274616', callingCode: '7', value: '+7 (717) 274-61-60' },
  { country: 'BY', number: '241235526', callingCode: '375', value: '+375 (24) 123-55-26' },
  { country: 'BY', number: '251104594', callingCode: '375', value: '+375 (25) 110-45-94' },
  { country: 'BY', number: '299854588', callingCode: '375', value: '+375 (29) 985-45-88' },
  { country: 'JP', number: '156878255', callingCode: '81', value: '+81 (15) 687-8255' },
];

// <Autocomplete> passes the TextField props, <PhoneField> formats the typed number
const PhoneTextFieldWithRef: React.ForwardRefRenderFunction<HTMLDivElement, TextFieldProps> = (
  p,
  r,
) => {
  // The native defaultValue of the input is not a phone value: PhoneField has its own one
  const { value, onChange, defaultValue: _defaultValue, ...restProps } = p;

  return (
    <PhoneField
      ref={r}
      {...restProps}
      templates={templates}
      value={String(value)}
      onChange={event => {
        if (onChange) {
          onChange(event);
        }
      }}
    />
  );
};

const PhoneTextField = React.forwardRef(PhoneTextFieldWithRef);

type Item = (typeof phones)[0];

// The flag of the country is taken from the templates of PhoneField
const flagOf = (country: string) =>
  templates.find(([countryCode]) => countryCode === country)?.[1] ?? null;

const ExampleAutocompleteOverrides: React.FC = () => {
  const [value, setValue] = React.useState<Item | null>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const { parseAndFormat } = usePhoneUtils({ templates });

  const filteritems: FilterItems<Item> = React.useCallback(
    (items, { query }) => {
      const { number, callingCode } = parseAndFormat(query);

      return items.filter(
        item => item.number.indexOf(number) !== -1 && callingCode === item.callingCode,
      );
    },
    [parseAndFormat],
  );

  return (
    <Autocomplete
      label={<FormattedMessage defaultMessage="Телефон из справочника" />}
      value={value}
      items={phones}
      isOpen={isOpen}
      filterItems={filteritems}
      clearOnBlur={false}
      onRequestClose={() => setIsOpen(false)}
      onRequestOpen={() => setIsOpen(true)}
      onChange={item => setValue(item)}
      selectedItemToString={item => item.value}
      overrides={{
        TextField: PhoneTextField,
      }}
    >
      {({ item, inputValue }, itemProps) => (
        <AutocompleteItem {...itemProps} key={item.number}>
          {flagOf(item.country)}{' '}
          <Highlighted text={item.value} highlight={inputValue} />
        </AutocompleteItem>
      )}
    </Autocomplete>
  );
};

export default ExampleAutocompleteOverrides;
