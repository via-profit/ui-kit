// A fixed Popper lives beside the modal in the DOM but belongs to its anchor.
const owners = new Map<HTMLElement, HTMLElement>();
export function registerPortal(node: HTMLElement, anchor: HTMLElement) {
  owners.set(node, anchor);

  return () => {
    owners.delete(node);
  };
}
export function containsTarget(root: HTMLElement, target: Node) {
  if (root.contains(target)) return true;
  const seen = new Set<Node>();
  let current = target;
  while (!seen.has(current)) {
    seen.add(current);
    const entry = Array.from(owners).find(([node]) => node.contains(current));
    if (!entry) break;
    current = entry[1];
    if (root.contains(current)) return true;
  }

  return false;
}
export function getFocusOrder(root: HTMLElement) {
  const visited = new Set<HTMLElement>();
  function collect(container: HTMLElement): HTMLElement[] {
    if (visited.has(container)) return [];
    visited.add(container);
    const fields = Array.from(
      container.querySelectorAll<HTMLElement>('input,button,select,textarea,a[href],[tabindex]'),
    );
    for (const [portal, anchor] of owners) {
      if (!container.contains(anchor) || container.contains(portal)) continue;
      const last = fields.reduce((index, el, i) => (anchor.contains(el) ? i : index), -1);
      fields.splice(last < 0 ? fields.length : last + 1, 0, ...collect(portal));
    }

    return fields;
  }

  return collect(root);
}

/** A dialog can have a portaled popup whose listener was attached after the dialog's. */
export function hasOpenPopover(container: HTMLElement | null) {
  if (!container) return false;

  return Array.from(container.ownerDocument.querySelectorAll('[data-ui-popover]')).some(node =>
    containsTarget(container, node),
  );
}

// Only bridge the boundaries of a portal. Within a panel and on the rest of the
// page the browser keeps control of Tab. A modal has its own cyclic TabManager.
export function tabThroughPopover(event: KeyboardEvent, panel: HTMLElement, anchor: HTMLElement) {
  const active = panel.ownerDocument.activeElement;
  if (!active || (!anchor.contains(active) && !panel.contains(active))) return;
  const selector = 'input,button,select,textarea,a[href],[tabindex],[contenteditable="true"]';
  const canFocus = (el: HTMLElement) =>
    el.tabIndex >= 0 &&
    !el.matches(':disabled,input[type="hidden"]') &&
    !el.closest('[inert],[hidden]') &&
    getComputedStyle(el).visibility !== 'hidden' &&
    getComputedStyle(el).display !== 'none';
  const controls = Array.from(panel.querySelectorAll<HTMLElement>(selector)).filter(canFocus);
  if (!controls.length) return;
  const triggers = [anchor, ...anchor.querySelectorAll<HTMLElement>(selector)].filter(canFocus);
  const lastTrigger = triggers[triggers.length - 1];
  let next: HTMLElement | undefined;
  if (!event.shiftKey && active === lastTrigger) next = controls[0];
  if (event.shiftKey && active === controls[0]) next = lastTrigger;
  if (!event.shiftKey && active === controls[controls.length - 1] && lastTrigger) {
    const page = Array.from(panel.ownerDocument.querySelectorAll<HTMLElement>(selector));
    next = page
      .slice(page.indexOf(lastTrigger) + 1)
      .find(el => !panel.contains(el) && canFocus(el));
  }
  if (next) {
    event.preventDefault();
    next.focus();
  }
}
