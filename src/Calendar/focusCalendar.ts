/** Callback ref for calendar popups. Fixed portals can mount after the first animation frame. */
export default function focusCalendar(panel: HTMLDivElement | null) {
  if (!panel) return;
  const day = panel.querySelector<HTMLElement>('[data-date][tabindex="0"]');
  (day ?? panel.querySelector<HTMLElement>('button:not(:disabled)'))?.focus({
    preventScroll: true,
  });
}
