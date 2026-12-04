import React from 'react';

import DocPage from '~/pages/DocPage';
import type { DocPageProps } from '~/pages/DocPage';

import ExampleNoSSROverview from '~/examples/no-ssr/ExampleNoSSROverview';

/**
 * The page of the component: the documentation with the live examples
 */
const NoSSROverview: React.FC<DocPageProps> = props => (
  <DocPage {...props} overrides={{ ExampleNoSSROverview }} />
);

export default NoSSROverview;
