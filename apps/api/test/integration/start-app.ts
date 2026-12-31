import type { Type } from '@nestjs/common';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import type { RouteOptions } from 'fastify';
import { PARAMS_PROVIDER_TOKEN } from 'nestjs-pino';
import { inject, vi } from 'vitest';

import { pinoHttpOptions } from '../../src/infra/logger/logger.module.js';
import { Mailer } from '../../src/infra/mailer/mailer.js';

interface Options {
  /** Recebe os logs, com as opções reais e no nível mais detalhado. */
  logs: string[];
  mailer?: Mailer;
  /** Rotas só do teste. */
  controllers?: Type[];
  /** Chamado para cada rota registrada no Fastify. */
  onRoute?: (route: RouteOptions) => void;
}

/** Sobe a API inteira contra o Postgres e o Redis dos containers. */
export async function startApp({
  logs,
  mailer,
  controllers = [],
  onRoute,
}: Options): Promise<NestFastifyApplication> {
  // A config é lida na importação do AppModule.
  vi.stubEnv('DATABASE_URL', inject('databaseUrl'));
  vi.stubEnv('REDIS_URL', inject('redisUrl'));
  const { AppModule } = await import('../../src/app.module.js');
  const { configureApp, createHttpAdapter } = await import('../../src/configure-app.js');

  const builder = Test.createTestingModule({ imports: [AppModule], controllers })
    .overrideProvider(PARAMS_PROVIDER_TOKEN)
    .useValue({
      pinoHttp: [
        pinoHttpOptions('api', 'test', 'trace'),
        { write: (line: string) => void logs.push(line) },
      ],
    });
  if (mailer) builder.overrideProvider(Mailer).useValue(mailer);
  const moduleRef = await builder.compile();

  const adapter = createHttpAdapter();
  if (onRoute) adapter.getInstance().addHook('onRoute', onRoute);
  const app = moduleRef.createNestApplication<NestFastifyApplication>(adapter);
  await configureApp(app);
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return app;
}
