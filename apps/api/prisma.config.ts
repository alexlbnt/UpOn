import './prisma/load-root-env.ts';

import { defineConfig } from 'prisma/config';

/** Config do CLI do Prisma. A API não passa por aqui: ela conecta com a `DATABASE_URL`. */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'node prisma/seed.ts' },
  // Conexão direta: migrations não funcionam pelo pooler em modo transação.
  // Vazia é aceito para o `prisma generate`, que não usa o banco (CI e Docker).
  datasource: { url: process.env.DIRECT_URL ?? '' },
});
