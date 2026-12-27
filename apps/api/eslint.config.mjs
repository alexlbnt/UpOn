import upon from '@upon/config/eslint';
import { defineConfig } from 'eslint/config';

export default defineConfig(upon, {
  languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } },
});
