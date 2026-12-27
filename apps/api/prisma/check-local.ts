// Roda antes do `prisma migrate reset` no `db:reset`.
import './load-root-env.ts';

import { assertLocalDatabase } from './local-database.ts';

assertLocalDatabase('DIRECT_URL', process.env.DIRECT_URL);
assertLocalDatabase('DATABASE_URL', process.env.DATABASE_URL);
