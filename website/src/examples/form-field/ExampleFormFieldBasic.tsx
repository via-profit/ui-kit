import React from 'react';
import FormField from '@via-profit/ui-kit/FormField';

const ExampleFormFieldBasic = () => {
  const [code, setCode] = React.useState('');

  return (
    <FormField
      label="Код заявки"
      hint="Четыре цифры из письма"
      error={code !== '' && !/^\d{4}$/.test(code)}
      errorText="Проверьте код"
    >
      {props => (
        <input {...props} inputMode="numeric" value={code}
          onChange={event => setCode(event.target.value)} />
      )}
    </FormField>
  );
};

export default ExampleFormFieldBasic;
