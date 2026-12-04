import styled from '../ThemeProvider/styled';
import React from 'react';

export type SwiperContainerProps = React.HTMLAttributes<HTMLDivElement>;

export const SwiperContainer = styled.div`
  width: 100%;
  overflow: hidden;
  position: relative;
`;

export default SwiperContainer;
