import base from '@upon/config/vitest';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(
  base,
  defineConfig({
    test: {
      include: ['src/**/*.test.ts', 'prisma/**/*.test.ts', 'test/**/*.e2e.test.ts'],
      // Os testes não leem o `.env` da máquina.
      env: {
        NODE_ENV: 'test',
        PORT: '3000',
        LOG_LEVEL: 'silent',
        CORS_ORIGINS: 'http://localhost:5173',
        // Porta sem servidor: nenhum teste depende do banco da máquina.
        DATABASE_URL: 'postgresql://upon:upon@127.0.0.1:1/upon',
      },
    },
  }),
);
