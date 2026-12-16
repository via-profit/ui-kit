import React from 'react';
import styled from '../ThemeProvider/styled';
import { motionStyles, themePadding } from '../ThemeProvider/tokens';

export type AccordionContentProps = React.HTMLAttributes<HTMLDivElement> & {
  readonly noPadding?: boolean;
  readonly isOpen: boolean;
};

type StyleProps = {
  readonly $isOpen: boolean;
};

/**
 * Animates the height with grid rows 0fr -> 1fr: no fixed max-height, so the tall content is not cut.
 * `visibility: hidden` of the collapsed content removes it from the tab order and the accessibility tree
 */
const StyledAccordionContent = styled.div<StyleProps>`
  ${motionStyles}
  display: grid;
  grid-template-rows: ${({ $isOpen }) => ($isOpen ? '1fr' : '0fr')};
  visibility: ${({ $isOpen }) => ($isOpen ? 'visible' : 'hidden')};
  transition:
    grid-template-rows var(--ui-slow) var(--ui-easing),
    visibility 0s linear ${({ $isOpen }) => ($isOpen ? '0s' : 'var(--ui-slow)')};
`;

const Clip = styled.div`
  min-height: 0;
  overflow: hidden;
`;

const Wrapper = styled.div<{ $noPadding: boolean }>`
  padding: ${({ $noPadding, theme }) => {
    const { y, x } = themePadding(theme, 'container');

    return $noPadding ? '0' : `${y} ${x}`;
  }};
`;

const AccordionContent: React.ForwardRefRenderFunction<HTMLDivElement, AccordionContentProps> = (
  props,
  ref,
) => {
  const { children, noPadding, isOpen, ...nativeProps } = props;

  return (
    <StyledAccordionContent role="region" {...nativeProps} $isOpen={isOpen} ref={ref}>
      <Clip>
        <Wrapper $noPadding={Boolean(noPadding)}>{children}</Wrapper>
      </Clip>
    </StyledAccordionContent>
  );
};

export default React.forwardRef(AccordionContent);
