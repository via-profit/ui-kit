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
