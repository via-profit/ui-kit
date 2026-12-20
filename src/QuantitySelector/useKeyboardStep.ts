import React from 'react';

export interface UseKeyboardStepOptions {
  readonly disabled: boolean;
  readonly readOnly: boolean;
  readonly step: number;
  readonly largeStep: number;
  readonly smallStep: number;
  readonly min: number;
  readonly max: number;

  /**
   * Changes the value by the signed amount
   */
  readonly onStep: (delta: number) => void;

  /**
   * Sets the exact value, e.g. for Home and End
   */
  readonly onSet: (value: number) => void;

  /**
   * Enters the manual input mode
   */
  readonly onEdit: () => void;
}

/**
 * The keyboard shortcuts of the value element:
 * ArrowUp/ArrowDown, Shift+Arrow, Alt+Arrow, PageUp/PageDown, Home/End and Enter/Space for the input
 */
export default function useKeyboardStep(
  options: UseKeyboardStepOptions,
): React.KeyboardEventHandler<HTMLElement> {
  const { disabled, readOnly, step, largeStep, smallStep, min, max, onStep, onSet, onEdit } =
    options;

  return React.useCallback<React.KeyboardEventHandler<HTMLElement>>(
    event => {
      if (disabled) {
        return;
      }

      let handled = true;

      switch (event.key) {
        case 'ArrowUp':
          if (!readOnly) {
            onStep(event.shiftKey ? largeStep : event.altKey ? smallStep : step);
          }
          break;
        case 'ArrowDown':
          if (!readOnly) {
            onStep(-(event.shiftKey ? largeStep : event.altKey ? smallStep : step));
          }
          break;
        case 'PageUp':
          if (!readOnly) {
            onStep(largeStep);
          }
          break;
        case 'PageDown':
          if (!readOnly) {
            onStep(-largeStep);
          }
          break;
        case 'Home':
          if (!readOnly) {
            onSet(min);
          }
          break;
        case 'End':
          // The default maximum is Infinity: there is no finite bound to jump to
          if (!readOnly && Number.isFinite(max)) {
            onSet(max);
          }
          break;
        case 'Enter':
        case ' ':
          if (!readOnly) {
            onEdit();
          }
          break;
        default:
          handled = false;
      }

      if (handled) {
        event.preventDefault();
      }
    },
    [disabled, readOnly, step, largeStep, smallStep, min, max, onStep, onSet, onEdit],
  );
}
