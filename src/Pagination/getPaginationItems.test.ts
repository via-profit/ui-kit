import { describe, expect, it } from 'vitest';

import getPaginationItems from './getPaginationItems';
import type { PaginationItemData } from './getPaginationItems';

const render = (items: PaginationItemData[]) =>
  items.map(item => (item.type === 'page' ? item.page : item.type));

describe('getPaginationItems', () => {
  it('builds the window around the current page with gaps', () => {
    // The example from the docs: 1 … 4 5 6 … 10
    expect(render(getPaginationItems({ count: 10, page: 5, siblings: 1, boundaries: 1 }))).toEqual([
      1,
      'gap-start',
      4,
      5,
      6,
      'gap-end',
      10,
    ]);
  });

  it('returns every page when they all fit', () => {
    expect(render(getPaginationItems({ count: 7, page: 4, siblings: 1, boundaries: 1 }))).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ]);
  });

  it('keeps the number of the items the same for every page', () => {
    const lengths = [1, 2, 3, 5, 10, 20].map(
      page => getPaginationItems({ count: 10, page, siblings: 1, boundaries: 1 }).length,
    );

    expect(lengths).toEqual(new Array(6).fill(7));
  });

  it('keeps the sibling window size near the start and the end', () => {
    // Near the start the missing page is shown as the page itself, not as a gap
    expect(render(getPaginationItems({ count: 10, page: 1, siblings: 1, boundaries: 1 }))).toEqual([
      1,
      2,
      3,
      4,
      5,
      'gap-end',
      10,
    ]);

    // Symmetrically near the end
    expect(render(getPaginationItems({ count: 10, page: 10, siblings: 1, boundaries: 1 }))).toEqual(
      [1, 'gap-start', 6, 7, 8, 9, 10],
    );

    // In the middle: a window of the siblings with the gaps on both sides
    expect(render(getPaginationItems({ count: 10, page: 2, siblings: 1, boundaries: 1 }))).toEqual([
      1,
      2,
      3,
      4,
      5,
      'gap-end',
      10,
    ]);
  });

  it('shows a single skipped page instead of a one-page gap', () => {
    // Page 7 is the only page between the window and the end pages: shown as the page
    expect(render(getPaginationItems({ count: 8, page: 8, siblings: 1, boundaries: 1 }))).toEqual([
      1,
      'gap-start',
      4,
      5,
      6,
      7,
      8,
    ]);
  });

  it('supports several boundary pages and wide siblings', () => {
    expect(render(getPaginationItems({ count: 20, page: 10, siblings: 2, boundaries: 2 }))).toEqual(
      [1, 2, 'gap-start', 8, 9, 10, 11, 12, 'gap-end', 19, 20],
    );
  });

  it('clamps the current page into the range', () => {
    expect(render(getPaginationItems({ count: 10, page: 0, siblings: 1, boundaries: 1 }))).toEqual(
      render(getPaginationItems({ count: 10, page: 1, siblings: 1, boundaries: 1 })),
    );

    expect(render(getPaginationItems({ count: 10, page: 99, siblings: 1, boundaries: 1 }))).toEqual(
      render(getPaginationItems({ count: 10, page: 10, siblings: 1, boundaries: 1 })),
    );
  });

  it('handles the tiny counts', () => {
    expect(render(getPaginationItems({ count: 1, page: 1, siblings: 1, boundaries: 1 }))).toEqual([
      1,
    ]);

    expect(render(getPaginationItems({ count: 0, page: 1, siblings: 1, boundaries: 1 }))).toEqual(
      [],
    );
  });
});
