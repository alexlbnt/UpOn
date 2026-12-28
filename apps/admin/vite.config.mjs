import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

import pkg from './package.json' with { type: 'json' };
import { resolveApiUrl } from './src/shared/lib/api-url.ts';

export default defineConfig(({ command, mode }) => {
  // Faltar a URL (ou ela ser inválida) tem que quebrar o build, não o painel publicado.
  if (command === 'build') {
    const { VITE_API_URL } = loadEnv(mode, import.meta.dirname);
    resolveApiUrl(VITE_API_URL, { required: Boolean(process.env.CF_PAGES) });
  }

  return {
    plugins: [
      // Antes do React. Gera o src/routeTree.gen.ts; os testes usam o que está versionado.
      !process.env.VITEST && tanstackRouter({ target: 'react', autoCodeSplitting: true }),
      react(),
      tailwindcss(),
    ],
    resolve: { tsconfigPaths: true },
    define: { __APP_VERSION__: JSON.stringify(pkg.version) },
    // Porta fixa: é a origem liberada no CORS_ORIGINS da API.
    server: { port: 5173, strictPort: true },
    preview: { port: 5173, strictPort: true },
  };
});
