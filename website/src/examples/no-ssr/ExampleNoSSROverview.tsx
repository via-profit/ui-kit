import React from 'react';

import NoSSR from '@via-profit/ui-kit/NoSSR';
import Paragraph from '@via-profit/ui-kit/Typography/Paragraph';

const Clock: React.FC = () => {
  const [time, setTime] = React.useState('');

  React.useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString('ru-RU'));
    update();

    const timer = window.setInterval(update, 1000);

    return () => window.clearInterval(timer);
  }, []);

  return <Paragraph>Время в браузере: {time || '…'}</Paragraph>;
};

const ExampleNoSSROverview: React.FC = () => (
  <NoSSR fallback={<Paragraph>Здесь будет время после загрузки страницы.</Paragraph>}>
    <Clock />
  </NoSSR>
);

export default ExampleNoSSROverview;
