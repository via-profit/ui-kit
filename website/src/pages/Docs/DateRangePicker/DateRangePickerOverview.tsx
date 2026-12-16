import React from 'react';
import DocPage, { type DocPageProps } from '~/pages/DocPage';
import ExampleDateRangePickerBasic from '~/examples/date-range-picker/ExampleDateRangePickerBasic';

const DateRangePickerOverview: React.FC<DocPageProps> = props => (
  <DocPage {...props} overrides={{ ExampleDateRangePickerBasic }} />
);

export default DateRangePickerOverview;
