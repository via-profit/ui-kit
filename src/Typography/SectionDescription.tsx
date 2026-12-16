import styled from '../ThemeProvider/styled';

import Paragraph from './Paragraph';

const SectionDescription = styled(Paragraph)`
  ${({ theme }) => theme.typography.sectionDescription}
  display: flex;
  justify-content: center;
  text-align: center;
  padding: 0 20%;
  margin-top: 2.4em;
  margin-bottom: 1em;
`;

export default SectionDescription;
