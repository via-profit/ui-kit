import React from 'react';
import DocPage, { type DocPageProps } from '~/pages/DocPage';
import ExampleActionMenuBasic from '~/examples/action-menu/ExampleActionMenuBasic';

const ActionMenuOverview: React.FC<DocPageProps> = props => (
  <DocPage {...props} overrides={{ ExampleActionMenuBasic }} />
);

export default ActionMenuOverview;
