import React from 'react';
import styled from '../ThemeProvider/styled';

const CalendarWeekDayLabel = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 300;
  font-size: 0.8em;
  user-select: none;
  width: 3em;
  height: 3em;
  color: ${({ theme }) => theme.color.textSecondary.toString()};
`;

export default React.memo(CalendarWeekDayLabel);
