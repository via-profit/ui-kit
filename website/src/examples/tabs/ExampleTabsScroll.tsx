import React from 'react';
import styled from '@emotion/styled';
import Tabs, { Tab, TabList, TabPanel, TabsProps } from '@via-profit/ui-kit/Tabs';
import Stack from '@via-profit/ui-kit/Stack';
import { useIntl } from 'react-intl';

const Narrow = styled.section`
  width: 100%;
  max-width: 22em;
  min-width: 0;
`;

const Title = styled.h3`
  margin: 0 0 0.5em;
  font: inherit;
  font-weight: 500;
`;

const Settings = styled.code`
  display: block;
  margin-bottom: 0.75em;
  font-size: 0.8em;
  overflow-wrap: anywhere;
`;

const Description = styled.p`
  margin: 0 0 0.75em;
  font-size: 0.9em;
`;

const ExampleTabsScroll: React.FC = () => {
  const intl = useIntl();
  const id = React.useId();
  const months = Array.from({ length: 12 }, (_, month) =>
    intl.formatDate(new Date(2026, month, 1), { month: 'long' }),
  );
  const configurations: {
    title: string;
    description: string;
    settings: string;
    props: TabsProps;
  }[] = [
    {
      title: intl.formatMessage({ defaultMessage: 'Перетаскивание и кнопки' }),
      description: intl.formatMessage({
        defaultMessage:
          'Потяните ряд мышью или выберите крайнюю вкладку. Рядом появится часть соседней. Кнопки доступны и на узком экране.',
      }),
      settings: 'dragToScroll · scrollButtons="auto" · allowScrollButtonsMobile',
      props: { dragToScroll: true, scrollButtons: 'auto', allowScrollButtonsMobile: true },
    },
    {
      title: intl.formatMessage({ defaultMessage: 'Перетаскивание отключено' }),
      description: intl.formatMessage({
        defaultMessage:
          'Используйте кнопки прокрутки, тачпад или Shift + колесо. Мышью вкладки можно только выбирать.',
      }),
      settings: 'dragToScroll={false} · scrollButtons="auto" · allowScrollButtonsMobile',
      props: { dragToScroll: false, scrollButtons: 'auto', allowScrollButtonsMobile: true },
    },
    {
      title: intl.formatMessage({ defaultMessage: 'Перетаскивание без кнопок' }),
      description: intl.formatMessage({
        defaultMessage: 'Потяните ряд мышью. Перетаскивание работает и при скрытых кнопках.',
      }),
      settings: 'dragToScroll · scrollButtons={false}',
      props: { dragToScroll: true, scrollButtons: false },
    },
    {
      title: intl.formatMessage({ defaultMessage: 'Стандартная полоса прокрутки' }),
      description: intl.formatMessage({
        defaultMessage:
          'Перетаскивание и кнопки отключены. Используйте полосу прокрутки, тачпад или Shift + колесо. Вид полосы зависит от браузера и системных настроек.',
      }),
      settings: 'dragToScroll={false} · scrollButtons={false} · visibleScrollbar',
      props: { dragToScroll: false, scrollButtons: false, visibleScrollbar: true },
    },
    {
      title: intl.formatMessage({ defaultMessage: 'Сегментированные вкладки на всю ширину' }),
      description: intl.formatMessage({
        defaultMessage:
          'Длинный ряд прокручивается и с fullWidth. Кнопки показаны постоянно на экранах от 600px, на узком экране доступен жест прокрутки.',
      }),
      settings: 'variant="segmented" · fullWidth · dragToScroll · scrollButtons={true}',
      props: { variant: 'segmented', fullWidth: true, dragToScroll: true, scrollButtons: true },
    },
    {
      title: intl.formatMessage({ defaultMessage: 'Прокрутка отключена' }),
      description: intl.formatMessage({
        defaultMessage:
          'Ряд обрезается по ширине контейнера. При scrollable={false} перетаскивание и кнопки не работают, даже если они включены в свойствах.',
      }),
      settings: 'scrollable={false} · dragToScroll · scrollButtons={true}',
      props: { scrollable: false, dragToScroll: true, scrollButtons: true },
    },
  ];

  return (
    <Stack gap="lg">
      {configurations.map(({ title, description, settings, props }, exampleIndex) => {
        const titleId = `${id}-${exampleIndex}`;

        return (
          <Narrow key={settings} aria-labelledby={titleId}>
            <Title id={titleId}>{title}</Title>
            <Description>{description}</Description>
            <Settings>{settings}</Settings>
            <Tabs defaultValue="0" activation="manual" {...props}>
              <TabList aria-labelledby={titleId}>
                {months.map((month, index) => (
                  <Tab key={month} value={String(index)}>
                    {month}
                  </Tab>
                ))}
              </TabList>
              {months.map((month, index) => (
                <TabPanel key={month} value={String(index)}>
                  {intl.formatMessage({ defaultMessage: 'Отчёт за {month}' }, { month })}
                </TabPanel>
              ))}
            </Tabs>
          </Narrow>
        );
      })}
    </Stack>
  );
};

export default ExampleTabsScroll;
