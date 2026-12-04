import React from 'react';

import DocPage from '~/pages/DocPage';
import type { DocPageProps } from '~/pages/DocPage';

import ExampleErrorBoundaryOverview from '~/examples/error-boundary/ExampleErrorBoundaryOverview';

/**
 * The page of the component: the documentation with the live examples
 */
const ErrorBoundaryOverview: React.FC<DocPageProps> = props => (
  <DocPage {...props} overrides={{ ExampleErrorBoundaryOverview }} />
);

export default ErrorBoundaryOverview;
