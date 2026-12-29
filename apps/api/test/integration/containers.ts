import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

import { GenericContainer, Wait } from 'testcontainers';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  interface ProvidedContext {
    databaseUrl: string;
    redisUrl: string;
  }
}

/** Sobe Postgres e Redis descartáveis, nas versões do docker-compose, e aplica as migrations. */
export default async function setup(project: TestProject) {
  const [postgres, redis] = await Promise.all([
    new GenericContainer('postgis/postgis:17-3.5')
      .withEnvironment({ POSTGRES_USER: 'upon', POSTGRES_PASSWORD: 'upon', POSTGRES_DB: 'upon' })
      .withExposedPorts(5432)
      // A imagem reinicia o servidor uma vez durante a inicialização.
      .withWaitStrategy(Wait.forLogMessage(/database system is ready to accept connections/, 2))
      .start(),
    new GenericContainer('redis:8.12').withExposedPorts(6379).start(),
  ]);

  const databaseUrl = `postgresql://upon:upon@${postgres.getHost()}:${postgres.getMappedPort(5432)}/upon`;
  const prismaCli = createRequire(import.meta.url).resolve('prisma/build/index.js');
  execFileSync(process.execPath, [prismaCli, 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl, DIRECT_URL: databaseUrl },
    stdio: 'pipe',
  });

  project.provide('databaseUrl', databaseUrl);
  project.provide('redisUrl', `redis://${redis.getHost()}:${redis.getMappedPort(6379)}`);

  return async () => {
    await Promise.all([postgres.stop(), redis.stop()]);
  };
}
