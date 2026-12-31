import { randomUUID } from 'node:crypto';

import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { problemDetailsSchema } from '@upon/contracts';
import { afterAll, beforeAll, expect, it } from 'vitest';

import { startApp } from './start-app.js';

/** Rota nova sem token entra aqui de propósito, nunca por esquecimento. */
const PUBLIC_ROUTES = [
  'GET /v1/health/live',
  'GET /v1/health/ready',
  'POST /v1/auth/forgot-password',
  'POST /v1/auth/login',
  'POST /v1/auth/refresh',
  'POST /v1/auth/register',
  'POST /v1/auth/resend-verification',
  'POST /v1/auth/reset-password',
  'POST /v1/auth/verify-email',
];

const routes: { method: string; url: string }[] = [];
let app: NestFastifyApplication;

beforeAll(async () => {
  app = await startApp({
    logs: [],
    onRoute: ({ method, url }) => {
      for (const name of [method].flat()) routes.push({ method: name, url });
    },
  });
});

afterAll(() => app.close());

it('todas as rotas registradas exigem token, menos as públicas da lista', async () => {
  // O HEAD espelha o GET, o OPTIONS é do CORS e o /docs não existe em produção.
  const tested = routes.filter(
    ({ method, url }) => !['HEAD', 'OPTIONS'].includes(method) && !url.startsWith('/docs'),
  );
  const open: string[] = [];
  for (const { method, url } of tested) {
    const response = await app.inject({
      method: method as 'GET',
      url: url.replace(/:\w+/g, randomUUID()),
      headers: { 'x-real-ip': '198.18.1.1' },
    });
    const refused =
      response.statusCode === 401 &&
      problemDetailsSchema.safeParse(response.json()).data?.code === 'UNAUTHENTICATED';
    if (!refused) open.push(`${method} ${url}`);
  }
  expect(open.sort()).toEqual(PUBLIC_ROUTES);
  expect(tested.length).toBeGreaterThan(PUBLIC_ROUTES.length);
});
