import React from 'react';

import DocPage from '~/pages/DocPage';
import type { DocPageProps } from '~/pages/DocPage';

import ExampleQuantitySelectorBasic from '~/examples/quantity-selector/ExampleQuantitySelectorBasic';
import ExampleQuantitySelectorControlled from '~/examples/quantity-selector/ExampleQuantitySelectorControlled';
import ExampleQuantitySelectorLayouts from '~/examples/quantity-selector/ExampleQuantitySelectorLayouts';
import ExampleQuantitySelectorSizes from '~/examples/quantity-selector/ExampleQuantitySelectorSizes';
import ExampleQuantitySelectorStates from '~/examples/quantity-selector/ExampleQuantitySelectorStates';
import ExampleQuantitySelectorFormat from '~/examples/quantity-selector/ExampleQuantitySelectorFormat';
import ExampleQuantitySelectorOverrides from '~/examples/quantity-selector/ExampleQuantitySelectorOverrides';

/**
 * The page of the component: the documentation with the live examples
 */
const QuantitySelectorOverview: React.FC<DocPageProps> = props => (
  <DocPage
    {...props}
    overrides={{
      ExampleQuantitySelectorBasic,
      ExampleQuantitySelectorControlled,
      ExampleQuantitySelectorLayouts,
      ExampleQuantitySelectorSizes,
      ExampleQuantitySelectorStates,
      ExampleQuantitySelectorFormat,
      ExampleQuantitySelectorOverrides,
    }}
  />
);

export default QuantitySelectorOverview;
