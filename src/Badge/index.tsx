import React from 'react';

import BadgeBase, { BadgeBaseProps } from './BadgeBase';

export type BadgeProps = BadgeBaseProps & {
  /**
   * Badge style variant\
   * Allowed variants: `standard`, `outlined` or `soft` (the pale background of the color)\
   * \
   * **Default**: `standard`
   */
  readonly variant?: 'standard' | 'outlined' | 'soft';
};

// One component for all variants, so changing the variant does not remount the badge
const Badge: React.ForwardRefRenderFunction<HTMLSpanElement, BadgeProps> = (
  { variant = 'standard', ...props },
  ref,
) => <BadgeBase {...props} variant={variant} ref={ref} />;

export default React.forwardRef(Badge);

export { default as BadgeBase } from './BadgeBase';
export * from './BadgeBase';

export { default as BadgeContainer } from './BadgeContainer';
export * from './BadgeContainer';

export { default as BadgeDot } from './BadgeDot';
export * from './BadgeDot';

export { default as BadgeTextWrapper } from './BadgeTextWrapper';
export * from './BadgeTextWrapper';

export { default as BadgeDeleteButton } from './BadgeDeleteButton';
export * from './BadgeDeleteButton';

export { default as BadgeDeleteIcon } from './BadgeDeleteIcon';
export * from './BadgeDeleteIcon';
