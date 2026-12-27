import { readFileSync } from 'node:fs';

import { z } from 'zod';

const packageJson: unknown = JSON.parse(
  readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'),
);

/** Versão da API, a mesma do `package.json`. */
export const API_VERSION = z.object({ version: z.string().min(1) }).parse(packageJson).version;
