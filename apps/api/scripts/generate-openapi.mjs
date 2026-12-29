// Grava o OpenAPI da API compilada: node scripts/generate-openapi.mjs <arquivo>
// Normalmente chamado por `pnpm api:generate` e `pnpm api:check`, que fazem o build antes.
import { generateKeyPairSync } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const [target] = process.argv.slice(2);
if (!target) throw new Error('Informe o arquivo de saída.');

const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });

// A config é validada na importação do AppModule. Valores fictícios e NODE_ENV=test (que ignora o
// `.env`) fazem o resultado ser igual em qualquer máquina. Nada se conecta a estes endereços.
Object.assign(process.env, {
  NODE_ENV: 'test',
  APP_ENV: '',
  PORT: '3000',
  LOG_LEVEL: 'silent',
  CORS_ORIGINS: 'http://localhost',
  DATABASE_URL: 'postgresql://openapi@127.0.0.1:1/openapi',
  REDIS_URL: 'redis://127.0.0.1:1',
  WEB_BASE_URL: 'http://localhost',
  MAIL_FROM: 'openapi@example.com',
  JWT_PRIVATE_KEY: Buffer.from(privateKey.export({ type: 'pkcs8', format: 'pem' })).toString(
    'base64',
  ),
  JWT_ACTIVE_KID: 'openapi',
});

const { createOpenApiDocument } = await import('../dist/openapi.js');
const file = resolve(target);
await mkdir(dirname(file), { recursive: true });
await writeFile(file, `${JSON.stringify(await createOpenApiDocument(), null, 2)}\n`);
