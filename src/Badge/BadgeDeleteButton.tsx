import { filledColors, resolveColor } from '../Color/resolveColor';
import React from 'react';
import styled from '../ThemeProvider/styled';
import { useTheme } from '../ThemeProvider/useTheme';

import ButtonBase from '../Button/ButtonBase';
import Color from '../Color';
import DeleteIcon from './BadgeDeleteIcon';
import type { ColorProp } from '../Color';

export type BadgeDeleteButtonProps = React.HTMLAttributes<HTMLButtonElement> & {
  readonly color?: ColorProp;
  readonly variant?: 'standard' | 'outlined' | 'soft';
};

type StyledProps = {
  readonly $color: Color;
  readonly $background: Color;
};

const StyledButton = styled(ButtonBase)<StyledProps>`
  display: flex;
  padding: 0.3em;
  font-size: 1em;
  align-items: center;
  justify-content: center;
  margin-left: 0.1em;
  margin-right: 0.14em;
  background-color: ${({ $background }) => $background.toString()};
  color: ${({ $color }) => $color.toString()};
  position: relative;
`;

const BadgeDeleteButton: React.ForwardRefRenderFunction<
  HTMLButtonElement,
  BadgeDeleteButtonProps
> = (props, ref) => {
  const { children, color = 'default', variant: badgeVariant = 'standard', ...nativeProps } = props;
  // The pale soft badge has the colored icon, as the outlined one
  const variant = badgeVariant === 'soft' ? 'outlined' : badgeVariant;
  const theme = useTheme();

  const { $color, $background } = React.useMemo(() => {
    if (variant === 'standard')
      return filledColors(color, theme.color, theme.color.surface.darken(20));
    const base = resolveColor(color, theme.color, theme.color.textPrimary);

    return {
      $color: color === 'primary' || color === 'secondary' ? base.darken(10) : base,
      $background: color === 'default' ? theme.color.surface : base.alpha(0),
    };
  }, [color, variant, theme.color]);

  return (
    <StyledButton {...nativeProps} $color={$color} $background={$background} ref={ref}>
      {typeof children === 'undefined' ? <DeleteIcon /> : children}
    </StyledButton>
  );
};

export default React.forwardRef(BadgeDeleteButton);
