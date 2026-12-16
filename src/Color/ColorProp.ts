export type ColorRole =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'info'
  | 'error'
  | 'warning'
  | 'success'
  | 'muted';
/** A semantic role or a custom color supported by Color.fromString. */
export type ColorProp = ColorRole | (string & Record<never, never>);
export default ColorProp;
