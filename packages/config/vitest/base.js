// @ts-check
import { defineConfig } from 'vitest/config';

/**
 * Base do Vitest. Cada pacote faz `mergeConfig(base, defineConfig({ ... }))`.
 * Testes de integração (Testcontainers) ganham config própria na API.
 */
export default defineConfig({
  test: {
    passWithNoTests: true,
    clearMocks: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
