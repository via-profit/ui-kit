import React from 'react';
import DocPage, { type DocPageProps } from '~/pages/DocPage';
import ExamplePopoverBasic from '~/examples/popover/ExamplePopoverBasic';

const PopoverOverview: React.FC<DocPageProps> = props => (
  <DocPage {...props} overrides={{ ExamplePopoverBasic }} />
);

export default PopoverOverview;
