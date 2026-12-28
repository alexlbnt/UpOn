import upon from '@upon/config/eslint';
import { defineConfig } from 'eslint/config';

export default defineConfig(
  { ignores: ['.expo/**', 'expo-env.d.ts', 'nativewind-env.d.ts'] },
  upon,
  { languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } } },
  {
    // Babel, Metro, Tailwind e Jest leem estes arquivos como CommonJS.
    files: ['*.config.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
);
