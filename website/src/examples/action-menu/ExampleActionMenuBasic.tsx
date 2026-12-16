import React from 'react';
import ActionMenu from '@via-profit/ui-kit/ActionMenu';

const ExampleActionMenuBasic = () => {
  const [result, setResult] = React.useState('Команда не выбрана');

  return (
    <>
      <ActionMenu label="Действия с файлом" trigger="Действия"
        items={[
          { id: 'copy', label: 'Создать копию' },
          { id: 'share', label: 'Поделиться', disabled: true },
          { id: 'remove', label: 'Удалить', danger: true, separatorBefore: true },
        ]}
        onSelect={id => setResult('Выбрана команда ' + id)}
      />
      <p role="status">{result}</p>
    </>
  );
};

export default ExampleActionMenuBasic;
