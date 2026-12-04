/**
 * The single size scale of the kit. The names describe the place, not the pixels:
 *
 * - `small` — compact and secondary places: tables, toolbars, dense lists;
 * - `medium` — ordinary forms and buttons, the default size;
 * - `large` — the main action of a screen and the touch interfaces: targets of 48px and more.
 */
export type Size = 'small' | 'medium' | 'large';

/** The sizes from the most compact to the largest: for loops and debugging */
export const SIZES: readonly Size[] = ['small', 'medium', 'large'];

/**
 * The value of a size by its name: the components pass their own numbers here,
 * so the sizes read as a table instead of a chain of conditions
 */
export const sizeValue = <T>(size: Size, values: Record<Size, T>): T => values[size];

export default sizeValue;
