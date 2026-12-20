import React from 'react';

/**
 * The finger moves farther than this while holding the button — the long press is cancelled:
 * the user scrolls the page, not changes the value
 */
const POINTER_MOVE_THRESHOLD = 8;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface UseLongPressOptions {
  readonly disabled: boolean;

  /**
   * Delay before the auto change starts, ms
   */
  readonly delay: number;

  /**
   * The initial interval between the steps, ms
   */
  readonly interval: number;

  /**
   * The minimal interval between the steps, ms
   */
  readonly minInterval: number;

  /**
   * The interval multiplier: 0 < acceleration < 1
   */
  readonly acceleration: number;

  /**
   * Applies one step and returns true if the value has changed
   */
  readonly onStep: () => boolean;

  /**
   * Called once when the interaction is finished and the value has changed
   */
  readonly onCommit: () => void;
}

export interface UseLongPressResult {
  readonly pressed: boolean;
  readonly onPointerDown: React.PointerEventHandler<HTMLButtonElement>;
  readonly onPointerLeave: React.PointerEventHandler<HTMLButtonElement>;
  readonly onBlur: React.FocusEventHandler<HTMLButtonElement>;
  readonly onKeyDown: React.KeyboardEventHandler<HTMLButtonElement>;
  readonly onClick: React.MouseEventHandler<HTMLButtonElement>;
}

type PressState = {
  readonly pointerId: number;
  readonly startX: number;
  readonly startY: number;
  delayTimer: ReturnType<typeof setTimeout> | null;
  repeatTimer: ReturnType<typeof setTimeout> | null;
  interval: number;
  triggered: boolean;
  changed: boolean;

  /**
   * Stops the press: clears the timers and the window listeners.
   * `committed` is true when the value changed during the press
   */
  complete: (commit: boolean, suppressClick: boolean) => void;
  cleanup: () => void;
};

/**
 * The long press with the speed-up.
 *
 * The browser fires `click` after the pointer is released. A short press does not change the value
 * on `pointerdown` or `pointerup`: the `click` does it, so a fast double click gives two steps
 * and a keyboard activation works too. After a long press the next pointer `click` is suppressed.
 */
export default function useLongPress(options: UseLongPressOptions): UseLongPressResult {
  const optionsRef = React.useRef(options);
  optionsRef.current = options;

  const [pressed, setPressed] = React.useState(false);
  const pressRef = React.useRef<PressState | null>(null);
  const suppressClickRef = React.useRef(false);

  // The component may be unmounted while the button is held
  React.useEffect(
    () => () => {
      const state = pressRef.current;

      if (state) {
        state.cleanup();
        pressRef.current = null;
      }

      suppressClickRef.current = false;
    },
    [],
  );

  const handlePointerDown = React.useCallback<React.PointerEventHandler<HTMLButtonElement>>(
    event => {
      if (optionsRef.current.disabled || event.button !== 0) {
        return;
      }

      // A press left from a broken pointer sequence must not keep its timers
      if (pressRef.current) {
        pressRef.current.complete(false, false);
      }

      suppressClickRef.current = false;

      const state: PressState = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        delayTimer: null,
        repeatTimer: null,
        interval: optionsRef.current.interval,
        triggered: false,
        changed: false,
        complete: () => undefined,
        cleanup: () => undefined,
      };

      const clearTimers = () => {
        if (state.delayTimer !== null) {
          clearTimeout(state.delayTimer);
          state.delayTimer = null;
        }

        if (state.repeatTimer !== null) {
          clearTimeout(state.repeatTimer);
          state.repeatTimer = null;
        }
      };

      const detach = () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('pointercancel', handlePointerCancel);
        window.removeEventListener('blur', handleWindowBlur);
      };

      const complete = (commit: boolean, suppressClick: boolean) => {
        const { triggered, changed } = state;

        clearTimers();
        detach();

        if (pressRef.current === state) {
          pressRef.current = null;
        }

        setPressed(false);
        suppressClickRef.current = suppressClick && triggered;

        if (commit && changed) {
          optionsRef.current.onCommit();
        }
      };

      const applyStep = () => {
        const changed = optionsRef.current.onStep();

        if (changed) {
          state.changed = true;
        }

        return changed;
      };

      // `setTimeout` chain: one timer at a time, no timer avalanche
      const scheduleNext = () => {
        state.repeatTimer = setTimeout(() => {
          state.repeatTimer = null;

          if (pressRef.current !== state) {
            return;
          }

          if (!applyStep()) {
            // The bound is reached: the button becomes disabled, the repeat stops
            setPressed(false);

            return;
          }

          const { interval, minInterval, acceleration } = optionsRef.current;

          if (!prefersReducedMotion()) {
            state.interval = Math.max(state.interval * acceleration, minInterval);
          } else {
            state.interval = interval;
          }

          scheduleNext();
        }, state.interval);
      };

      const startRepeat = () => {
        state.delayTimer = null;

        if (pressRef.current !== state) {
          return;
        }

        state.triggered = true;
        state.interval = optionsRef.current.interval;

        if (!applyStep()) {
          setPressed(false);

          return;
        }

        setPressed(true);
        scheduleNext();
      };

      const handlePointerMove = (moveEvent: PointerEvent) => {
        if (moveEvent.pointerId !== state.pointerId) {
          return;
        }

        const dx = moveEvent.clientX - state.startX;
        const dy = moveEvent.clientY - state.startY;

        if (dx * dx + dy * dy > POINTER_MOVE_THRESHOLD * POINTER_MOVE_THRESHOLD) {
          complete(true, false);
        }
      };

      const handlePointerUp = (upEvent: PointerEvent) => {
        if (upEvent.pointerId !== state.pointerId) {
          return;
        }

        // The short press is completed by the click; a long press commits here
        complete(true, true);
      };

      const handlePointerCancel = (cancelEvent: PointerEvent) => {
        if (cancelEvent.pointerId !== state.pointerId) {
          return;
        }

        complete(true, false);
      };

      // The window lost the focus, e.g. the user switched to another application
      const handleWindowBlur = () => {
        complete(true, false);
      };

      state.complete = complete;
      state.cleanup = () => {
        clearTimers();
        detach();
      };

      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerCancel);
      window.addEventListener('blur', handleWindowBlur);

      pressRef.current = state;
      state.delayTimer = setTimeout(startRepeat, Math.max(0, optionsRef.current.delay));
    },
    [],
  );

  const handlePointerLeave = React.useCallback<React.PointerEventHandler<HTMLButtonElement>>(
    event => {
      const state = pressRef.current;

      if (!state || state.pointerId !== event.pointerId) {
        return;
      }

      // The finger went out of the button: the hold is cancelled, the value keeps the already made steps
      state.complete(true, false);
    },
    [],
  );

  const handleClick = React.useCallback<React.MouseEventHandler<HTMLButtonElement>>(event => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      event.preventDefault();

      return;
    }

    if (optionsRef.current.disabled) {
      return;
    }

    if (optionsRef.current.onStep()) {
      optionsRef.current.onCommit();
    }
  }, []);

  // A keyboard activation does not follow a long press: the next click is a new interaction
  const handleKeyDown = React.useCallback<React.KeyboardEventHandler<HTMLButtonElement>>(event => {
    if (event.key === 'Enter' || event.key === ' ') {
      suppressClickRef.current = false;
    }
  }, []);

  const handleBlur = React.useCallback<React.FocusEventHandler<HTMLButtonElement>>(() => {
    const state = pressRef.current;

    if (state) {
      state.complete(true, false);
    }
  }, []);

  return {
    pressed,
    onPointerDown: handlePointerDown,
    onPointerLeave: handlePointerLeave,
    onBlur: handleBlur,
    onKeyDown: handleKeyDown,
    onClick: handleClick,
  };
}
