import base from '@upon/config/vitest';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(
  base,
  defineConfig({
    test: {
      include: ['src/**/*.test.ts', 'test/**/*.e2e.test.ts'],
      // Os testes não leem o `.env` da máquina.
      env: {
        NODE_ENV: 'test',
        PORT: '3000',
        LOG_LEVEL: 'silent',
        CORS_ORIGINS: 'http://localhost:5173',
      },
    },
  }),
);
