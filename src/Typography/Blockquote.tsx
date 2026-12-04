import styled from '../ThemeProvider/styled';

const Blockquote = styled.blockquote`
  font-size: 1em;
  font-weight: 400;
  font-style: italic;
  position: relative;
  border-left: 4px solid ${({ theme }) => theme.color.textSecondary.lighten(20).toString()};
  color: currentColor;
  margin: 0;
  padding: 1em 0 1em 2em;
  & > p:first-of-type {
    margin-top: 0;
  }
  & > p:last-of-type {
    margin-bottom: 0;
  }
`;

export default Blockquote;
