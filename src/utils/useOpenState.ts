import React from 'react';

export interface OpenStateProps {
  /** Controlled independently of the selected value. */
  readonly isOpen?: boolean;
  /** Initial open state when isOpen is omitted. */
  readonly defaultOpen?: boolean;
  /** A request from the control. Changing isOpen externally does not call this. */
  readonly onOpenChange?: (isOpen: boolean) => void;
}
export default function useOpenState(
  { isOpen, defaultOpen = false, onOpenChange }: OpenStateProps,
  legacy = false,
) {
  const [internal, setInternal] = React.useState(defaultOpen);
  const controlled = isOpen !== undefined;
  const open = isOpen ?? internal;
  React.useEffect(() => {
    if (
      controlled &&
      !onOpenChange &&
      !legacy &&
      typeof process !== 'undefined' &&
      process.env.NODE_ENV !== 'production'
    ) {
      console.warn(
        '[ui-kit] Controlled isOpen without onOpenChange. Use defaultOpen for internal state.',
      );
    }
  }, [controlled, legacy, onOpenChange]);
  const request = React.useCallback(
    (next: boolean) => {
      if (open === next) return;
      if (!controlled) setInternal(next);
      onOpenChange?.(next);
    },
    [controlled, open, onOpenChange],
  );

  return [open, request] as const;
}
