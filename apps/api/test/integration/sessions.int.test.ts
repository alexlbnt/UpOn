import { randomUUID } from 'node:crypto';

import { Controller, Get } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import {
  authTokensSchema,
  CSRF_HEADER,
  meResponseSchema,
  PlatformRole,
  problemDetailsSchema,
} from '@upon/contracts';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { PlatformRoles } from '../../src/common/decorators/platform-roles.js';
import { PrismaService } from '../../src/infra/prisma/prisma.service.js';
import { hashOpaqueToken } from '../../src/modules/auth/domain/opaque-token.js';
import { Argon2PasswordHasher } from '../../src/modules/auth/infra/argon2-password-hasher.js';
import { startApp } from './start-app.js';

/** Rota só do teste: a área admin ainda não existe. */
@Controller('admin-sample')
class AdminSampleController {
  @Get()
  @PlatformRoles(PlatformRole.PLATFORM_ADMIN)
  list() {
    return { ok: true };
  }
}

const PASSWORD = 'senha-de-teste-1';
const ORIGIN = 'http://localhost:5173';
const COOKIE = '__Host-upon_refresh';
const mobileTokensSchema = authTokensSchema.required();

const logs: string[] = [];
let app: NestFastifyApplication;
let prisma: PrismaService;
let passwordHash: string;
let userId: string;
let email: string;
let ip: string;
let ipCounter = 0;

beforeAll(async () => {
  app = await startApp({ logs, controllers: [AdminSampleController] });
  prisma = app.get(PrismaService);
  passwordHash = await new Argon2PasswordHasher().hash(PASSWORD);
});

afterAll(() => app.close());

beforeEach(async () => {
  email = `${randomUUID()}@example.com`;
  // Faixa diferente da usada em auth.int.test.ts, que divide o mesmo Redis.
  ip = `192.0.2.${++ipCounter}`;
  const user = await prisma.user.create({ data: { name: 'Ana Exemplo', email, passwordHash } });
  userId = user.id;
});

const post = (path: string, payload: object = {}, headers: Record<string, string> = {}) =>
  app.inject({
    method: 'POST',
    url: `/v1/auth/${path}`,
    headers: { 'x-real-ip': ip, 'user-agent': 'vitest', ...headers },
    payload,
  });
const bearer = (token: string) => ({ authorization: `Bearer ${token}` });
const get = (url: string, token: string) => app.inject({ url, headers: bearer(token) });
const me = (token: string) => get('/v1/me', token);

const login = async () =>
  mobileTokensSchema.parse(
    (await post('login', { email, password: PASSWORD, client: 'MOBILE' })).json(),
  );
const refresh = (refreshToken: string) => post('refresh', { refreshToken });

type Response = Awaited<ReturnType<typeof post>>;
const result = (response: Response) => [
  response.statusCode,
  problemDetailsSchema.parse(response.json()).code,
];
const REVOKED = [401, 'SESSION_REVOKED'];

/** Faz a rotação deste refresh parecer mais antiga que a tolerância. */
const ageRotation = (refreshToken: string) =>
  prisma.session.update({
    where: { refreshTokenHash: hashOpaqueToken(refreshToken) },
    data: { rotatedAt: new Date(Date.now() - 11_000) },
  });

describe('rotação', () => {
  it('troca os dois tokens, mantém a família e renova a validade', async () => {
    const first = await login();
    await prisma.session.updateMany({
      where: { userId },
      data: { expiresAt: new Date(Date.now() + 60_000) },
    });
    const response = await refresh(first.refreshToken);
    expect(response.statusCode).toBe(200);
    expect(response.headers['cache-control']).toBe('no-store');
    const second = mobileTokensSchema.parse(response.json());
    expect(second.refreshToken).not.toBe(first.refreshToken);

    const sessions = await prisma.session.findMany({ where: { userId }, orderBy: { id: 'asc' } });
    expect(sessions).toHaveLength(2);
    expect(sessions[1]?.familyId).toBe(sessions[0]?.familyId);
    expect(sessions[0]?.rotatedAt).not.toBeNull();
    expect(sessions[1]).toMatchObject({
      refreshTokenHash: hashOpaqueToken(second.refreshToken),
      client: 'MOBILE',
      userAgent: 'vitest',
      rotatedAt: null,
    });
    const days = (Number(sessions[1]?.expiresAt) - Date.now()) / 86_400_000;
    expect(days).toBeCloseTo(30, 1);
    expect((await me(second.accessToken)).statusCode).toBe(200);
    expect((await refresh(second.refreshToken)).statusCode).toBe(200);
  });

  it('o access anterior continua valendo até vencer', async () => {
    const first = await login();
    await refresh(first.refreshToken);
    expect((await me(first.accessToken)).statusCode).toBe(200);
  });
});

describe('reuso', () => {
  it('fora da tolerância, revoga a família inteira, mas não os outros aparelhos', async () => {
    const other = await login();
    const first = await login();
    const second = mobileTokensSchema.parse((await refresh(first.refreshToken)).json());
    await ageRotation(first.refreshToken);

    expect(result(await refresh(first.refreshToken))).toEqual(REVOKED);
    expect(result(await refresh(second.refreshToken))).toEqual(REVOKED);
    expect(result(await me(second.accessToken))).toEqual(REVOKED);
    expect((await me(other.accessToken)).statusCode).toBe(200);
  });

  it('dentro da tolerância, a repetição não estende a janela', async () => {
    const { refreshToken } = await login();
    await refresh(refreshToken);
    const rotatedAt = new Date(Date.now() - 5_000);
    const where = { refreshTokenHash: hashOpaqueToken(refreshToken) };
    await prisma.session.update({ where, data: { rotatedAt } });
    expect((await refresh(refreshToken)).statusCode).toBe(200);
    expect((await prisma.session.findUniqueOrThrow({ where })).rotatedAt).toEqual(rotatedAt);
  });
});

describe('corrida', () => {
  it('refresh simultâneos do mesmo token funcionam, cada um com a sua sessão', async () => {
    const { refreshToken } = await login();
    const responses = await Promise.all(Array.from({ length: 5 }, () => refresh(refreshToken)));
    expect(responses.map(({ statusCode }) => statusCode)).toEqual([200, 200, 200, 200, 200]);

    const tokens = responses.map((response) => mobileTokensSchema.parse(response.json()));
    expect(new Set(tokens.map((token) => token.refreshToken)).size).toBe(5);
    for (const token of tokens) expect((await me(token.accessToken)).statusCode).toBe(200);
    const families = await prisma.session.groupBy({ by: ['familyId'], where: { userId } });
    expect(families).toHaveLength(1);
  });

  it('nenhum refresh simultâneo escapa do logout-all', async () => {
    for (let round = 0; round < 10; round++) {
      const { accessToken, refreshToken } = await login();
      ip = `198.18.0.${++ipCounter}`;
      const [out] = await Promise.all([
        post('logout-all', {}, bearer(accessToken)),
        refresh(refreshToken),
        refresh(refreshToken),
        refresh(refreshToken),
      ]);
      expect(out.statusCode).toBe(204);
      expect(await prisma.session.count({ where: { userId, revokedAt: null } })).toBe(0);
    }
  });
});

describe('expiração', () => {
  it('refresh vencido ou desconhecido pede novo login', async () => {
    const { refreshToken } = await login();
    await prisma.session.updateMany({ where: { userId }, data: { expiresAt: new Date() } });
    expect(result(await refresh(refreshToken))).toEqual(REVOKED);
    expect(result(await refresh('desconhecido'))).toEqual(REVOKED);
  });

  it('access vencido responde TOKEN_EXPIRED, e os inválidos, UNAUTHENTICATED', async () => {
    const { accessToken } = await login();
    const { sid } = new JwtService().decode<{ sid: string }>(accessToken);
    const expired = new JwtService().sign(
      { sid },
      {
        algorithm: 'ES256',
        privateKey: Buffer.from(process.env.JWT_PRIVATE_KEY ?? '', 'base64').toString(),
        keyid: 'test-1',
        issuer: 'upon-api',
        subject: userId,
        expiresIn: -1,
      },
    );
    expect(result(await me(expired))).toEqual([401, 'TOKEN_EXPIRED']);
    expect(result(await me('nada'))).toEqual([401, 'UNAUTHENTICATED']);
    const basic = await app.inject({ url: '/v1/me', headers: { authorization: 'Basic YTpi' } });
    expect(result(basic)).toEqual([401, 'UNAUTHENTICATED']);
  });
});

describe('logout', () => {
  it('encerra só a sessão atual, inclusive as rotações dela', async () => {
    const other = await login();
    const first = await login();
    const second = mobileTokensSchema.parse((await refresh(first.refreshToken)).json());

    expect((await post('logout', {}, bearer(second.accessToken))).statusCode).toBe(204);
    expect(result(await me(first.accessToken))).toEqual(REVOKED);
    expect(result(await me(second.accessToken))).toEqual(REVOKED);
    // Mesmo dentro da tolerância de reuso.
    expect(result(await refresh(first.refreshToken))).toEqual(REVOKED);
    expect(result(await refresh(second.refreshToken))).toEqual(REVOKED);
    expect((await me(other.accessToken)).statusCode).toBe(200);
  });

  it('logout-all encerra todos os aparelhos, só deste usuário', async () => {
    const [phone, tablet] = [await login(), await login()];
    const stranger = await prisma.user.create({
      data: { name: 'Bruno', email: `${randomUUID()}@example.com`, passwordHash },
    });
    await prisma.session.create({
      data: {
        userId: stranger.id,
        familyId: randomUUID(),
        refreshTokenHash: randomUUID(),
        client: 'MOBILE',
        expiresAt: new Date(Date.now() + 60_000),
      },
    });

    expect((await post('logout-all', {}, bearer(phone.accessToken))).statusCode).toBe(204);
    for (const { accessToken, refreshToken } of [phone, tablet]) {
      expect(result(await me(accessToken))).toEqual(REVOKED);
      expect(result(await refresh(refreshToken))).toEqual(REVOKED);
    }
    expect(await prisma.session.count({ where: { userId: stranger.id, revokedAt: null } })).toBe(1);
  });
});

describe('situação da conta', () => {
  it('suspensa: recusa access e refresh na hora, e volta a valer se for reativada', async () => {
    const { accessToken, refreshToken } = await login();
    await prisma.user.update({ where: { id: userId }, data: { status: 'SUSPENDED' } });
    expect(result(await me(accessToken))).toEqual([403, 'ACCOUNT_SUSPENDED']);
    expect(result(await refresh(refreshToken))).toEqual([403, 'ACCOUNT_SUSPENDED']);

    await prisma.user.update({ where: { id: userId }, data: { status: 'ACTIVE' } });
    expect((await me(accessToken)).statusCode).toBe(200);
    expect((await refresh(refreshToken)).statusCode).toBe(200);
  });

  it('excluída: a sessão termina', async () => {
    const { accessToken, refreshToken } = await login();
    await prisma.user.update({ where: { id: userId }, data: { status: 'DELETED' } });
    expect(result(await me(accessToken))).toEqual(REVOKED);
    expect(result(await refresh(refreshToken))).toEqual(REVOKED);
  });

  it('o papel da plataforma vem do banco, não do token', async () => {
    const { accessToken } = await login();
    expect(result(await get('/v1/admin-sample', accessToken))).toEqual([403, 'FORBIDDEN']);
    const setRole = (platformRole: PlatformRole) =>
      prisma.user.update({ where: { id: userId }, data: { platformRole } });
    await setRole('PLATFORM_ADMIN');
    expect((await get('/v1/admin-sample', accessToken)).statusCode).toBe(200);
    await setRole('PLATFORM_SUPPORT');
    expect(result(await get('/v1/admin-sample', accessToken))).toEqual([403, 'FORBIDDEN']);
  });
});

it('GET /v1/me devolve a conta, ainda sem vínculos', async () => {
  const { accessToken } = await login();
  expect(meResponseSchema.parse((await me(accessToken)).json())).toEqual({
    id: userId,
    name: 'Ana Exemplo',
    email,
    emailVerified: false,
    phone: null,
    platformRole: 'NONE',
    memberships: [],
  });
  await prisma.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } });
  expect((await me(accessToken)).json()).toMatchObject({ emailVerified: true });
});

describe('painel (cookie)', () => {
  const web = { origin: ORIGIN, [CSRF_HEADER]: '1' };
  const webLogin = (headers: Record<string, string> = web) =>
    post('login', { email, password: PASSWORD, client: 'WEB' }, headers);
  const cookieOf = (response: Response) =>
    response.cookies.find(({ name }) => name === COOKIE) as
      { value: string; [attribute: string]: unknown } | undefined;
  const cookieHeader = (value = '') => ({ cookie: `${COOKIE}=${value}` });

  it('o login entrega o refresh só no cookie', async () => {
    const response = await webLogin();
    expect(response.statusCode).toBe(200);
    expect(response.json()).not.toHaveProperty('refreshToken');
    expect(cookieOf(response)).toMatchObject({
      path: '/',
      httpOnly: true,
      secure: true,
      sameSite: 'Strict',
      maxAge: 30 * 86_400,
    });
    // O prefixo __Host- proíbe Domain.
    expect(cookieOf(response)).not.toHaveProperty('domain');
  });

  it('renova pelo cookie e o logout o apaga', async () => {
    const old = cookieOf(await webLogin())?.value;
    const response = await post('refresh', {}, { ...web, ...cookieHeader(old) });
    expect(response.statusCode).toBe(200);
    expect(response.json()).not.toHaveProperty('refreshToken');
    const current = cookieOf(response)?.value;
    expect(current).toBeTruthy();
    expect(current).not.toBe(old);

    const { accessToken } = authTokensSchema.parse(response.json());
    const logout = await post('logout', {}, bearer(accessToken));
    expect(logout.statusCode).toBe(204);
    expect(cookieOf(logout)).toMatchObject({ value: '', path: '/', secure: true });
    const after = await post('refresh', {}, { ...web, ...cookieHeader(current) });
    expect(result(after)).toEqual(REVOKED);
  });

  it.each<[string, Record<string, string>]>([
    ['sem Origin', { [CSRF_HEADER]: '1' }],
    ['de outra origem', { origin: 'https://evil.example.com', [CSRF_HEADER]: '1' }],
    ['sem o cabeçalho próprio', { origin: ORIGIN }],
  ])('recusa login e refresh %s, sem gastar o cookie', async (_name, headers) => {
    expect(result(await webLogin(headers))).toEqual([403, 'FORBIDDEN']);
    const value = cookieOf(await webLogin())?.value;
    const forged = await post('refresh', {}, { ...headers, ...cookieHeader(value) });
    expect(result(forged)).toEqual([403, 'FORBIDDEN']);
    expect(await prisma.session.count({ where: { userId, rotatedAt: { not: null } } })).toBe(0);
  });

  it('sem cookie, responde que não há sessão', async () => {
    expect(result(await post('refresh', {}, web))).toEqual([401, 'UNAUTHENTICATED']);
  });

  it('o refresh de um canal não vale no outro', async () => {
    const mobile = await login();
    const fromCookie = await post('refresh', {}, { ...web, ...cookieHeader(mobile.refreshToken) });
    expect(result(fromCookie)).toEqual(REVOKED);
    const value = cookieOf(await webLogin())?.value ?? '';
    expect(result(await refresh(value))).toEqual(REVOKED);
  });
});

it('nenhum token aparece nos logs, e o reuso fica registrado', async () => {
  logs.length = 0;
  const web = { origin: ORIGIN, [CSRF_HEADER]: '1' };
  const first = await login();
  const second = mobileTokensSchema.parse((await refresh(first.refreshToken)).json());
  await ageRotation(first.refreshToken);
  await refresh(first.refreshToken);
  await me(second.accessToken);
  const panel = await post('login', { email, password: PASSWORD, client: 'WEB' }, web);
  const cookie = panel.cookies.find(({ name }) => name === COOKIE)?.value ?? '';
  await post('refresh', {}, { ...web, cookie: `${COOKIE}=${cookie}` });

  const output = logs.join('\n');
  expect(output).toContain('/v1/auth/refresh');
  expect(output).toContain('Reuso de refresh token');
  const tokens = [...Object.values(first), ...Object.values(second), cookie].map(String);
  for (const token of tokens.filter((value) => value.length > 20)) {
    expect(output).not.toContain(token);
    expect(output).not.toContain(hashOpaqueToken(token));
  }
  expect(cookie).not.toBe('');
});
