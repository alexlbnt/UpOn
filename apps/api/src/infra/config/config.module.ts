import { fileURLToPath } from 'node:url';

import { ConfigModule } from '@nestjs/config';
import type { z } from 'zod';

import { parseEnv } from './env.js';

/** `.env` da raiz do monorepo. Só existe em dev; o ambiente do processo tem prioridade. */
const envFilePath = fileURLToPath(new URL('../../../../../.env', import.meta.url));

/** `ConfigService` global, com o ambiente validado pelo schema do processo (api ou worker). */
export function configModule(schema: z.ZodType<Record<string, unknown>>) {
  return ConfigModule.forRoot({
    isGlobal: true,
    envFilePath,
    ignoreEnvFile: process.env.NODE_ENV === 'test' || process.env.NODE_ENV === 'production',
    validate: (raw) => parseEnv(schema, raw),
  });
}
