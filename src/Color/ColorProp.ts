/**
 * The color of the component: a name of the theme color or any CSS color as a custom value.
 *
 * The extra `string & {}` keeps the autocomplete of the three names while the custom colors
 * (`'#123456'`, `'rebeccapurple'`) stay allowed
 */
export type ColorProp = 'default' | 'primary' | 'secondary' | (string & Record<never, never>);

export default ColorProp;
