import React from 'react';
import styled from '../ThemeProvider/styled';

import Button from '../Button';
import { css } from '@emotion/react';

export interface CalendarCellProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * if cell day is today, then property will be true
   */
  readonly isToday?: boolean;

  /**
   * if cell day is selected, then property will be true
   */
  readonly isSelected?: boolean;

  /**
   * if cell day is disabled, then property will be true
   */
  readonly isDisabled?: boolean;

  /**
   * Cell accent color\
   * Possibility variants: `primary` `secondary` or custom color string like hex or rgb format
   */
  readonly accentColor?: 'primary' | 'secondary' | string;

  readonly fill?: boolean;
}

const Btn = styled(Button)<{ $fill?: boolean; $isSelected?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8em;
  width: 3em;
  height: 3em;
  padding: 1em;
  margin: 0;
  min-width: 0;
  position: relative;
  color: ${({ theme, $isSelected, disabled }) => {
    switch (true) {
      case $isSelected:
        return theme.color.accentPrimaryContrast.toString();
      // The days out of minDate/maxDate are dimmed
      case disabled:
        return theme.color.textPrimary.alpha(0.3).toString();
      default:
        return theme.color.textPrimary.toString();
    }
  }};
  border-radius: ${({ theme }) => theme.shape.radius.lg};
  ${({ $fill, theme, $isSelected }) =>
    $fill &&
    !$isSelected &&
    css`
      background-color: transparent;
      position: relative;
      color: ${theme.color.accentPrimaryContrast.toString()};
      &:before {
        position: absolute;
        border-radius: ${'calc(' + theme.shape.radius.sm + ' * 0.8)'};
        inset: 0.6em;
        content: '';
        background-color: ${theme.color.accentPrimary.alpha(0.9).toString()};
      }
      & > span {
        position: relative;
        color: ${theme.color.accentPrimaryContrast.toString()};
      }
    `};
`;

const CalendarCell: React.ForwardRefRenderFunction<HTMLButtonElement, CalendarCellProps> = (
  props,
  ref,
) => {
  const { isToday, children, isSelected, isDisabled, accentColor, fill, ...restProps } = props;

  return (
    <Btn
      iconOnly
      type="button"
      $fill={fill}
      $isSelected={isSelected}
      variant={isSelected ? 'standard' : isToday ? 'outlined' : 'plain'}
      color={isSelected || isToday ? accentColor : 'default'}
      tabIndex={isDisabled ? -1 : restProps.tabIndex}
      disabled={isDisabled}
      {...restProps}
      ref={ref}
    >
      {children}
    </Btn>
  );
};

export default React.forwardRef(CalendarCell);
