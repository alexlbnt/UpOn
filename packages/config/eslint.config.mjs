import { defineConfig } from 'eslint/config';

import upon from './eslint/index.js';

export default defineConfig(upon, {
  languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } },
});
