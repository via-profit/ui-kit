import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import js from '@eslint/js';
import { FlatCompat } from '@eslint/eslintrc';

const baseDirectory = path.dirname(fileURLToPath(import.meta.url));

// The rules stay in the familiar eslintrc format; FlatCompat translates them to the flat config
const compat = new FlatCompat({
  baseDirectory,
  recommendedConfig: js.configs.recommended,
});
const legacyConfig = JSON.parse(
  fs.readFileSync(path.join(baseDirectory, '.eslintrc.json'), 'utf8'),
);

export default [
  {
    ignores: ['dist/**', 'build/**', 'website/**', 'packages/**'],
  },
  ...compat.config(legacyConfig),
];
