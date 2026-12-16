import React from 'react';
import DocPage, { type DocPageProps } from '~/pages/DocPage';
import ExampleFormSectionBasic from '~/examples/form-section/ExampleFormSectionBasic';

const FormSectionOverview: React.FC<DocPageProps> = props => (
  <DocPage {...props} overrides={{ ExampleFormSectionBasic }} />
);

export default FormSectionOverview;
