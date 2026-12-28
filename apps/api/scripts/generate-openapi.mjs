// Grava o OpenAPI da API compilada: node scripts/generate-openapi.mjs <arquivo>
// Normalmente chamado por `pnpm api:generate` e `pnpm api:check`, que fazem o build antes.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const [target] = process.argv.slice(2);
if (!target) throw new Error('Informe o arquivo de saída.');

// A config é validada na importação do AppModule. Valores fictícios e NODE_ENV=test (que ignora o
// `.env`) fazem o resultado ser igual em qualquer máquina. Nada se conecta a estes endereços.
Object.assign(process.env, {
  NODE_ENV: 'test',
  APP_ENV: '',
  PORT: '3000',
  LOG_LEVEL: 'silent',
  CORS_ORIGINS: 'http://localhost',
  DATABASE_URL: 'postgresql://openapi@127.0.0.1:1/openapi',
});

const { createOpenApiDocument } = await import('../dist/openapi.js');
const file = resolve(target);
await mkdir(dirname(file), { recursive: true });
await writeFile(file, `${JSON.stringify(await createOpenApiDocument(), null, 2)}\n`);
