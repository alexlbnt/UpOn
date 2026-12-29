import { generateKeyPairSync } from 'node:crypto';

import base from '@upon/config/vitest';
import { defineConfig, mergeConfig } from 'vitest/config';

// Gerada a cada execução: nenhuma chave entra no repositório, nem de teste.
const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();

// Os testes não leem o `.env` da máquina.
const env = {
  NODE_ENV: 'test',
  PORT: '3000',
  LOG_LEVEL: 'silent',
  CORS_ORIGINS: 'http://localhost:5173',
  // Portas sem servidor: nenhum teste depende do banco ou do Redis da máquina.
  DATABASE_URL: 'postgresql://upon:upon@127.0.0.1:1/upon',
  REDIS_URL: 'redis://127.0.0.1:1',
  // Cada teste de integração usa um IP próprio, para não dividir o rate limit.
  TRUST_PROXY: 'true',
  WEB_BASE_URL: 'http://localhost:5173',
  MAIL_FROM: 'UPON <nao-responda@example.com>',
  JWT_PRIVATE_KEY: Buffer.from(pem).toString('base64'),
  JWT_ACTIVE_KID: 'test-1',
};

export default mergeConfig(
  base,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'unit',
            env,
            include: ['src/**/*.test.ts', 'prisma/**/*.test.ts', 'test/**/*.e2e.test.ts'],
          },
        },
        {
          extends: true,
          test: {
            name: 'integration',
            env,
            include: ['test/integration/**/*.int.test.ts'],
            globalSetup: ['test/integration/containers.ts'],
            testTimeout: 30_000,
            hookTimeout: 60_000,
          },
        },
      ],
    },
  }),
);
