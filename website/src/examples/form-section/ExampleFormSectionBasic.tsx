import React from 'react';
import FormSection from '@via-profit/ui-kit/FormSection';
import TextField from '@via-profit/ui-kit/TextField';

const ExampleFormSectionBasic = () => {
  const [city, setCity] = React.useState('Пермь');

  return (
    <FormSection header="Доставка" collapsible summary={city}
      invalid={!city.trim()} errorText="Заполните адрес доставки">
      <TextField fullWidth label="Город" value={city}
        onChange={event => setCity(event.target.value)} />
    </FormSection>
  );
};

export default ExampleFormSectionBasic;
