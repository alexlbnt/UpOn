import base from '@upon/config/vitest';
import { defineConfig, mergeConfig } from 'vitest/config';

import viteConfig from './vite.config.mjs';

export default defineConfig((env) =>
  mergeConfig(
    mergeConfig(viteConfig(env), base),
    defineConfig({
      test: {
        environment: 'jsdom',
        include: ['src/**/*.test.{ts,tsx}'],
        setupFiles: ['src/test/setup.ts'],
      },
    }),
  ),
);
