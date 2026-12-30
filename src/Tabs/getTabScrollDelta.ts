type Bounds = Pick<DOMRect, 'left' | 'right' | 'width'>;

export const TAB_PREVIEW_WIDTH = 48;

/** Physical horizontal scroll delta, valid for both LTR and RTL native scrolling. */
const getTabScrollDelta = (
  viewport: Bounds,
  target: Bounds,
  leftNeighbor?: Bounds,
  rightNeighbor?: Bounds,
  rtl = false,
) => {
  if (viewport.width <= 0) return 0;
  if (target.width > viewport.width) {
    return rtl ? target.right - viewport.right : target.left - viewport.left;
  }
  const min = target.right - viewport.right;
  const max = target.left - viewport.left;
  let delta = Math.max(min, Math.min(max, 0));
  const leftPreview = leftNeighbor
    ? Math.max(leftNeighbor.left, leftNeighbor.right - TAB_PREVIEW_WIDTH) - viewport.left
    : max;
  const rightPreview = rightNeighbor
    ? Math.min(rightNeighbor.right, rightNeighbor.left + TAB_PREVIEW_WIDTH) - viewport.right
    : min;

  // Prefer the edge the target needs to reveal. For a fully visible target,
  // reveal the neighbor at the nearest clipped edge with one minimal movement.
  if (leftNeighbor && leftPreview < delta && (delta < 0 || (delta === 0 && max < -min))) {
    delta = Math.max(min, leftPreview);
  } else if (rightNeighbor && rightPreview > delta) {
    delta = Math.min(max, rightPreview);
  } else if (leftNeighbor && leftPreview < delta) {
    delta = Math.max(min, leftPreview);
  }

  return delta;
};

export default getTabScrollDelta;
