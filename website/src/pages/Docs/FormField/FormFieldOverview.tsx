import React from 'react';
import DocPage, { type DocPageProps } from '~/pages/DocPage';
import ExampleFormFieldBasic from '~/examples/form-field/ExampleFormFieldBasic';

const FormFieldOverview: React.FC<DocPageProps> = props => (
  <DocPage {...props} overrides={{ ExampleFormFieldBasic }} />
);

export default FormFieldOverview;
