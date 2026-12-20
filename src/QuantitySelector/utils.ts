/**
 * The development-only warnings help to notice wrong props without failing the app.
 * The production bundle has no `process`, so the access is guarded
 */
export const isDev = () => typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production';

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

/**
 * Number of digits after the point, e.g. 2 for 0.05
 */
export const countDecimals = (value: number): number => {
  if (!Number.isFinite(value) || Number.isInteger(value)) {
    return 0;
  }

  const [mantissa, exponent] = String(value).split('e-');
  const fraction = (mantissa.split('.')[1] || '').length;

  return exponent ? fraction + Number(exponent) : fraction;
};

const roundTo = (value: number, decimals: number): number =>
  decimals === 0 ? Math.round(value) : Number(value.toFixed(Math.min(decimals, 20)));

/**
 * Snaps the value to the nearest step counted from `min`.
 * The result is rounded to the precision of `step` and `min`: 0.1 + 0.2 gives 0.3, not 0.30000000000000004
 */
export const snapToStep = (value: number, min: number, step: number): number => {
  const snapped = Math.round((value - min) / step) * step + min;
  const decimals = Math.max(countDecimals(step), countDecimals(min));

  return roundTo(snapped, decimals);
};

export interface QuantitySelectorConfig {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly snapOnStep: boolean;
}

/**
 * Clamps the value to the bounds and, when `snapOnStep` is set, moves it to the nearest step from `min`.
 * The snap result is clamped again: a maximum that is not on the step grid must still be respected
 */
export const normalizeValue = (
  value: number,
  { min, max, step, snapOnStep }: QuantitySelectorConfig,
): number => {
  const clamped = clamp(value, min, max);

  if (!snapOnStep) {
    return clamped;
  }

  return clamp(snapToStep(clamped, min, step), min, max);
};

/**
 * Adds a signed amount without the floating point artifacts, e.g. 0.2 + 0.1 = 0.3
 */
export const addStep = (value: number, delta: number, min: number, step: number): number => {
  const decimals = Math.max(
    countDecimals(step),
    countDecimals(min),
    Math.min(countDecimals(value), 12),
  );

  return roundTo(value + delta, decimals);
};

/**
 * The formatter of the displayed value. The input and the logic always use the raw number
 */
export const createFormatter = (
  formatOptions?: Intl.NumberFormatOptions,
): ((value: number) => string) => {
  if (!formatOptions) {
    return value => String(value);
  }

  try {
    const formatter = new Intl.NumberFormat(undefined, formatOptions);

    return value => formatter.format(value);
  } catch (error) {
    if (isDev()) {
      console.warn('[ui-kit] QuantitySelector: invalid «formatOptions»', error);
    }

    return value => String(value);
  }
};

/**
 * The draft of the edit input is valid while it is empty, a lone minus (when negatives are allowed)
 * or a number with an optional leading minus. Leading zeros are allowed: `007` becomes `7`
 */
export const isAllowedDraft = (draft: string, allowNegative: boolean): boolean => {
  if (draft === '' || (allowNegative && draft === '-')) {
    return true;
  }

  return allowNegative ? /^-?\d+$/.test(draft) : /^\d+$/.test(draft);
};

/**
 * Returns null for an empty or incomplete draft: the previous valid value must stay
 */
export const parseDraft = (draft: string): number | null => {
  if (draft === '' || draft === '-') {
    return null;
  }

  const value = Number(draft);

  return Number.isFinite(value) ? value : null;
};
