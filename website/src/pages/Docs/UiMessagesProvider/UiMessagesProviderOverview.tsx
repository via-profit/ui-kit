import React from 'react';
import DocPage, { type DocPageProps } from '~/pages/DocPage';
import ExampleUiMessagesProviderBasic from '~/examples/ui-messages-provider/ExampleUiMessagesProviderBasic';

const UiMessagesProviderOverview: React.FC<DocPageProps> = props => (
  <DocPage {...props} overrides={{ ExampleUiMessagesProviderBasic }} />
);

export default UiMessagesProviderOverview;
