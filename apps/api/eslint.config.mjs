import upon from '@upon/config/eslint';
import { defineConfig } from 'eslint/config';

export default defineConfig({ ignores: ['src/generated/**'] }, upon, {
  languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } },
});
