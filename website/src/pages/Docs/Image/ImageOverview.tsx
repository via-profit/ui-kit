import React from 'react';

import DocPage from '~/pages/DocPage';
import type { DocPageProps } from '~/pages/DocPage';

import ExampleImageOverview from '~/examples/image/ExampleImageOverview';

/**
 * The page of the component: the documentation with the live examples
 */
const ImageOverview: React.FC<DocPageProps> = props => (
  <DocPage {...props} overrides={{ ExampleImageOverview }} />
);

export default ImageOverview;
