import { Body, Controller, Get, Module, Post } from '@nestjs/common';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { healthResponseSchema, problemDetailsSchema } from '@upon/contracts';
import { createZodDto } from 'nestjs-zod';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { AppModule } from '../src/app.module.js';
import { Public } from '../src/common/decorators/public.js';
import { configureApp, createHttpAdapter } from '../src/configure-app.js';
import {
  READINESS_CHECKS,
  type ReadinessCheck,
} from '../src/modules/health/application/readiness.service.js';

class SampleDto extends createZodDto(z.object({ address: z.object({ cep: z.string() }) })) {}

/** Rotas só do teste, para exercitar validação e erro inesperado. */
@Public()
@Controller('sample')
class SampleController {
  @Post()
  create(@Body() body: SampleDto) {
    return body;
  }

  @Get('boom')
  boom() {
    throw new Error('segredo interno');
  }
}

@Module({ imports: [AppModule], controllers: [SampleController] })
class TestModule {}

let app: NestFastifyApplication;

/** Com `null`, valem as dependências reais do app. */
async function start(checks: ReadinessCheck[] | null = []) {
  const builder = Test.createTestingModule({ imports: [TestModule] });
  if (checks) builder.overrideProvider(READINESS_CHECKS).useValue(checks);
  const moduleRef = await builder.compile();
  app = moduleRef.createNestApplication<NestFastifyApplication>(createHttpAdapter());
  await configureApp(app);
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
}

afterEach(() => app.close());

describe('health', () => {
  it('live responde com a versão e um X-Request-Id gerado', async () => {
    await start();
    const res = await app.inject('/v1/health/live');
    expect(res.statusCode).toBe(200);
    expect(healthResponseSchema.parse(res.json()).status).toBe('ok');
    expect(res.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('ready responde 200 sem dependências', async () => {
    await start();
    const res = await app.inject('/v1/health/ready');
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ status: 'ok', checks: {} });
  });

  it('ready responde 503 com uma dependência fora do ar, e o live continua ok', async () => {
    await start([{ name: 'database', check: () => Promise.reject(new Error('fora')) }]);
    const res = await app.inject('/v1/health/ready');
    expect(res.statusCode).toBe(503);
    expect(res.json()).toMatchObject({ status: 'error', checks: { database: 'error' } });
    expect((await app.inject('/v1/health/live')).statusCode).toBe(200);
  });

  it('sobe com o banco e o Redis inacessíveis, e o ready acusa', async () => {
    await start(null);
    const res = await app.inject('/v1/health/ready');
    expect(res.statusCode).toBe(503);
    expect(res.json()).toMatchObject({
      status: 'error',
      checks: { database: 'error', redis: 'error' },
    });
  });
});

describe('X-Request-Id', () => {
  it.each([
    ['propaga um id seguro', 'pedido-12345', true],
    ['troca um id com caracteres especiais', 'abc"}{evil=1', false],
    ['troca um id longo demais', 'a'.repeat(65), false],
  ])('%s', async (_name, sent, kept) => {
    await start();
    const res = await app.inject({ url: '/v1/health/live', headers: { 'x-request-id': sent } });
    expect(res.headers['x-request-id'] === sent).toBe(kept);
    expect(res.headers['x-request-id']).toBeTruthy();
  });
});

describe('erros em Problem Details', () => {
  const json = { 'content-type': 'application/json' };

  it.each([
    ['rota inexistente', { url: '/v1/nada' }, 404, 'NOT_FOUND'],
    ['fora do prefixo', { url: '/nada' }, 404, 'NOT_FOUND'],
    ['URL malformada', { url: '/v1/%zz' }, 400, 'BAD_REQUEST'],
    [
      'JSON malformado',
      { method: 'POST', url: '/v1/sample', headers: json, payload: '{' },
      400,
      'BAD_REQUEST',
    ],
    [
      'tipo de conteúdo não aceito',
      { method: 'POST', url: '/v1/sample', headers: { 'content-type': 'text/csv' }, payload: 'a' },
      415,
      'BAD_REQUEST',
    ],
    [
      'corpo grande demais',
      {
        method: 'POST',
        url: '/v1/sample',
        headers: json,
        payload: JSON.stringify({ a: 'x'.repeat(1_100_000) }),
      },
      413,
      'BAD_REQUEST',
    ],
    ['erro inesperado', { url: '/v1/sample/boom' }, 500, 'INTERNAL_ERROR'],
  ] as const)('%s', async (_name, request, status, code) => {
    await start();
    const res = await app.inject(request);
    expect(res.statusCode).toBe(status);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.headers['x-request-id']).toBeTruthy();
    expect(problemDetailsSchema.parse(res.json())).toMatchObject({ status, code });
    expect(res.body).not.toContain('segredo interno');
  });

  it('validação Zod vira 422 com errors[]', async () => {
    await start();
    const res = await app.inject({ method: 'POST', url: '/v1/sample', payload: { address: {} } });
    expect(res.statusCode).toBe(422);
    expect(problemDetailsSchema.parse(res.json())).toMatchObject({
      code: 'VALIDATION_FAILED',
      errors: [{ path: 'address.cep', code: 'invalid_type' }],
    });
  });
});

describe('cabeçalhos', () => {
  const preflight = (origin: string) =>
    app.inject({
      method: 'OPTIONS',
      url: '/v1/sample',
      headers: { origin, 'access-control-request-method': 'PATCH' },
    });

  it('CORS só libera as origens configuradas', async () => {
    await start();
    const allowed = await preflight('http://localhost:5173');
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(allowed.headers['access-control-allow-methods']).toContain('PATCH');
    // O painel envia o refresh em cookie.
    expect(allowed.headers['access-control-allow-credentials']).toBe('true');
    const denied = await preflight('https://evil.example.com');
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('aplica o Helmet', async () => {
    await start();
    const res = await app.inject('/v1/health/live');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toBeTruthy();
  });
});

describe('/docs', () => {
  it('abre fora de produção e publica o OpenAPI 3.1 com o prefixo', async () => {
    await start();
    expect((await app.inject('/docs')).statusCode).toBe(200);
    const doc = (await app.inject('/docs-json')).json<{ openapi: string; paths: object }>();
    expect(doc.openapi).toBe('3.1.0');
    expect(Object.keys(doc.paths)).toContain('/v1/health/live');
  });
});

describe('/docs em produção', () => {
  it('não existe', async () => {
    vi.resetModules();
    vi.stubEnv('APP_ENV', 'production');
    vi.stubEnv('RESEND_API_KEY', 'chave-de-teste');
    const { AppModule: ProductionModule } = await import('../src/app.module.js');
    const { configureApp: configure, createHttpAdapter: adapter } =
      await import('../src/configure-app.js');
    const moduleRef = await Test.createTestingModule({ imports: [ProductionModule] }).compile();
    app = moduleRef.createNestApplication<NestFastifyApplication>(adapter());
    await configure(app);
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
    expect((await app.inject('/docs')).statusCode).toBe(404);
    expect((await app.inject('/docs-json')).statusCode).toBe(404);
    expect((await app.inject('/v1/health/live')).statusCode).toBe(200);
  });
});
