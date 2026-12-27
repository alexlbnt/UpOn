import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Carrega o `.env` da raiz do monorepo, se existir. O ambiente do processo tem prioridade. */
const path = fileURLToPath(new URL('../../../.env', import.meta.url));
if (existsSync(path)) process.loadEnvFile(path);
