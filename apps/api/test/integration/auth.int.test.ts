import { createHash, createPublicKey, randomUUID } from 'node:crypto';

import { JwtService } from '@nestjs/jwt';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { authTokensSchema, problemDetailsSchema } from '@upon/contracts';
import { PARAMS_PROVIDER_TOKEN } from 'nestjs-pino';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it, vi } from 'vitest';

import { BackgroundTasks } from '../../src/infra/background-tasks.service.js';
import { pinoHttpOptions } from '../../src/infra/logger/logger.module.js';
import { Mailer, type MailMessage } from '../../src/infra/mailer/mailer.js';
import { PrismaService } from '../../src/infra/prisma/prisma.service.js';
import { RedisService } from '../../src/infra/redis/redis.service.js';
import { hashOpaqueToken } from '../../src/modules/auth/domain/opaque-token.js';

class FakeMailer extends Mailer {
  readonly sent: MailMessage[] = [];
  failure: Error | undefined;

  send(message: MailMessage): Promise<void> {
    if (this.failure) return Promise.reject(this.failure);
    this.sent.push(message);
    return Promise.resolve();
  }
}

const PASSWORD = 'senha-original-1';
const NEW_PASSWORD = 'senha-trocada-2';

const mailer = new FakeMailer();
const logs: string[] = [];
let app: NestFastifyApplication;
let prisma: PrismaService;
let redis: RedisService;
let email: string;
let ip: string;
let ipCounter = 0;

beforeAll(async () => {
  // A config é lida na importação do AppModule.
  vi.stubEnv('DATABASE_URL', inject('databaseUrl'));
  vi.stubEnv('REDIS_URL', inject('redisUrl'));
  const { AppModule } = await import('../../src/app.module.js');
  const { configureApp, createHttpAdapter } = await import('../../src/configure-app.js');

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(Mailer)
    .useValue(mailer)
    // As opções reais do log, no nível mais detalhado, gravando na memória.
    .overrideProvider(PARAMS_PROVIDER_TOKEN)
    .useValue({
      pinoHttp: [
        pinoHttpOptions('api', 'test', 'trace'),
        { write: (line: string) => void logs.push(line) },
      ],
    })
    .compile();
  app = moduleRef.createNestApplication<NestFastifyApplication>(createHttpAdapter());
  await configureApp(app);
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  prisma = app.get(PrismaService);
  redis = app.get(RedisService);
});

afterAll(() => app.close());

beforeEach(() => {
  email = `${randomUUID()}@example.com`;
  ip = nextIp();
  mailer.sent.length = 0;
  mailer.failure = undefined;
});

const nextIp = () => `203.0.113.${++ipCounter}`;

async function post(path: string, payload: object) {
  const response = await app.inject({
    method: 'POST',
    url: `/v1/auth/${path}`,
    headers: { 'x-real-ip': ip, 'user-agent': 'vitest' },
    payload,
  });
  await app.get(BackgroundTasks).drain();
  return response;
}

const register = (change: object = {}) =>
  post('register', {
    name: 'Ana Exemplo',
    email,
    password: PASSWORD,
    acceptTerms: true,
    acceptPrivacy: true,
    ...change,
  });
const login = (password = PASSWORD, address = email) =>
  post('login', { email: address, password, client: 'MOBILE' });

const findUser = () =>
  prisma.user.findUniqueOrThrow({
    where: { email },
    include: { consents: true, authTokens: true, sessions: true },
  });

/** Token do último e-mail, lido do link como o painel fará. */
function lastToken(): string {
  const token = /#token=([\w-]+)/.exec(mailer.sent.at(-1)?.html ?? '')?.[1];
  if (!token) throw new Error('O último e-mail não tem token.');
  return token;
}

const codeOf = (response: { json: () => unknown }) =>
  problemDetailsSchema.parse(response.json()).code;

describe('cadastro', () => {
  it('grava a conta com Argon2id, consentimentos e só o hash do token', async () => {
    const response = await register({ acceptMarketing: true });
    expect(response.statusCode).toBe(202);
    expect(response.body).toBe('');

    const user = await findUser();
    expect(user.passwordHash).toMatch(/^\$argon2id\$/);
    expect(user.emailVerifiedAt).toBeNull();
    expect(user.consents.map(({ type }) => type).sort()).toEqual(['MARKETING', 'PRIVACY', 'TERMS']);
    expect(user.consents.every(({ version, acceptedAt }) => version && acceptedAt)).toBe(true);
    expect(user.authTokens).toHaveLength(1);
    expect(user.authTokens[0]?.tokenHash).toBe(hashOpaqueToken(lastToken()));
    expect(mailer.sent).toHaveLength(1);
    expect(mailer.sent[0]?.to).toBe(email);
    expect(mailer.sent[0]?.text).toContain('/verificar-email#token=');
  });

  it('e-mail já cadastrado: mesma resposta, conta intacta e aviso ao dono', async () => {
    const first = await register();
    const before = await findUser();
    const second = await register({ email: email.toUpperCase(), name: 'Outra Pessoa' });

    expect([second.statusCode, second.body]).toEqual([first.statusCode, first.body]);
    expect(await findUser()).toEqual(before);
    expect(mailer.sent.at(-1)?.subject).toBe('Você já tem uma conta');
    expect(mailer.sent.at(-1)?.html).not.toContain('Outra Pessoa');
  });

  it('dois cadastros simultâneos criam uma conta só', async () => {
    const responses = await Promise.all([register(), register()]);
    expect(responses.map(({ statusCode }) => statusCode)).toEqual([202, 202]);
    expect(await prisma.user.count({ where: { email } })).toBe(1);
  });

  it('senha curta e termos recusados viram 422 e não criam conta', async () => {
    const response = await register({ password: '1234567', acceptTerms: false });
    expect(response.statusCode).toBe(422);
    expect(await prisma.user.count({ where: { email } })).toBe(0);
  });

  it('falha no envio não derruba o cadastro', async () => {
    mailer.failure = new Error('fora do ar');
    expect((await register()).statusCode).toBe(202);
    expect(await prisma.user.count({ where: { email } })).toBe(1);
  });
});

describe('verificação de e-mail', () => {
  it('verifica uma vez só', async () => {
    await register();
    const token = lastToken();
    expect((await post('verify-email', { token })).statusCode).toBe(204);
    expect((await findUser()).emailVerifiedAt).not.toBeNull();

    const again = await post('verify-email', { token });
    expect([again.statusCode, codeOf(again)]).toEqual([400, 'INVALID_TOKEN']);
  });

  it('recusa token vencido e token de outra finalidade', async () => {
    await register();
    const expired = lastToken();
    await prisma.authToken.updateMany({
      where: { tokenHash: hashOpaqueToken(expired) },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    expect(codeOf(await post('verify-email', { token: expired }))).toBe('INVALID_TOKEN');

    await post('forgot-password', { email });
    expect(codeOf(await post('verify-email', { token: lastToken() }))).toBe('INVALID_TOKEN');
  });

  it('o reenvio troca o token anterior', async () => {
    await register();
    const old = lastToken();
    expect((await post('resend-verification', { email })).statusCode).toBe(200);
    expect(codeOf(await post('verify-email', { token: old }))).toBe('INVALID_TOKEN');
    expect((await post('verify-email', { token: lastToken() })).statusCode).toBe(204);
  });

  it('o reenvio não manda nada para conta inexistente ou já verificada', async () => {
    expect((await post('resend-verification', { email })).statusCode).toBe(200);
    expect(mailer.sent).toHaveLength(0);

    await register();
    await post('verify-email', { token: lastToken() });
    await post('resend-verification', { email });
    expect(mailer.sent).toHaveLength(1);
  });
});

describe('login', () => {
  it('devolve o JWT ES256 e um refresh do qual o banco só tem o hash', async () => {
    await register();
    const response = await login();
    expect(response.statusCode).toBe(200);
    const tokens = authTokensSchema.parse(response.json());

    const user = await findUser();
    const [session] = user.sessions;
    expect(user.sessions).toHaveLength(1);
    expect(session).toMatchObject({
      refreshTokenHash: hashOpaqueToken(tokens.refreshToken),
      client: 'MOBILE',
      userAgent: 'vitest',
    });

    const pem = Buffer.from(process.env.JWT_PRIVATE_KEY ?? '', 'base64').toString();
    const { header, payload } = new JwtService().verify<Record<string, unknown>>(
      tokens.accessToken,
      {
        publicKey: createPublicKey(pem).export({ type: 'spki', format: 'pem' }),
        algorithms: ['ES256'],
        issuer: 'upon-api',
        complete: true,
      },
    );
    expect(header).toMatchObject({ alg: 'ES256', kid: 'test-1' });
    expect(payload).toMatchObject({ sub: user.id, sid: session?.id, platformRole: 'NONE' });
    expect(Number(payload.exp) - Number(payload.iat)).toBe(900);
    expect(tokens.expiresIn).toBe(900);
  });

  it('senha errada, e-mail inexistente e conta excluída têm a mesma resposta', async () => {
    await register();
    const wrong = await login('senha-errada');
    const missing = await login(PASSWORD, `${randomUUID()}@example.com`);
    await prisma.user.update({ where: { email }, data: { status: 'DELETED' } });
    const deleted = await login();

    expect(wrong.statusCode).toBe(401);
    expect(codeOf(wrong)).toBe('INVALID_CREDENTIALS');
    expect(missing.json()).toEqual(wrong.json());
    expect(deleted.json()).toEqual(wrong.json());
  });

  it('conta suspensa só é informada a quem acerta a senha', async () => {
    await register();
    await prisma.user.update({ where: { email }, data: { status: 'SUSPENDED' } });
    expect(codeOf(await login('senha-errada'))).toBe('INVALID_CREDENTIALS');
    const response = await login();
    expect([response.statusCode, codeOf(response)]).toEqual([403, 'ACCOUNT_SUSPENDED']);
    expect((await findUser()).sessions).toHaveLength(0);
  });
});

describe('bloqueio progressivo', () => {
  it('após 5 falhas recusa até a senha certa, mesmo de outro IP', async () => {
    await register();
    for (let i = 0; i < 5; i++) expect((await login('senha-errada')).statusCode).toBe(401);

    ip = nextIp();
    const blocked = await login();
    expect([blocked.statusCode, codeOf(blocked)]).toEqual([429, 'RATE_LIMITED']);
    const wait = Number(blocked.headers['retry-after']);
    expect(wait).toBeGreaterThan(0);
    expect(wait).toBeLessThanOrEqual(60);
  });

  it('dobra a espera depois que o bloqueio vence', async () => {
    for (let i = 0; i < 5; i++) await login('senha-errada');
    const lock = `auth:login:lock:${createHash('sha256').update(email).digest('hex')}`;
    expect(await redis.del(lock)).toBe(1);

    expect((await login('senha-errada')).statusCode).toBe(401);
    expect(await redis.ttl(lock)).toBeGreaterThan(60);
  });

  it('tentativas simultâneas não furam o bloqueio', async () => {
    const statuses: number[] = [];
    await Promise.all(
      Array.from({ length: 30 }, async (_, i) => {
        const response = await app.inject({
          method: 'POST',
          url: '/v1/auth/login',
          headers: { 'x-real-ip': `198.51.100.${i + 1}` },
          payload: { email, password: 'senha-errada', client: 'WEB' },
        });
        statuses.push(response.statusCode);
      }),
    );
    expect(statuses.filter((status) => status === 401)).toHaveLength(5);
    expect(statuses.filter((status) => status === 429)).toHaveLength(25);
  });

  it('o login certo zera a contagem', async () => {
    await register();
    for (let i = 0; i < 4; i++) await login('senha-errada');
    expect((await login()).statusCode).toBe(200);
    expect((await login('senha-errada')).statusCode).toBe(401);
    expect((await login()).statusCode).toBe(200);
  });
});

describe('recuperação de senha', () => {
  it('responde igual com e sem conta, e só envia para quem tem', async () => {
    const missing = await post('forgot-password', { email });
    expect(mailer.sent).toHaveLength(0);
    await register();
    const existing = await post('forgot-password', { email });
    expect(missing.statusCode).toBe(200);
    expect([existing.statusCode, existing.body]).toEqual([missing.statusCode, missing.body]);
    expect(mailer.sent.at(-1)?.subject).toBe('Redefina sua senha');
  });

  it('troca a senha, revoga as sessões, verifica o e-mail e libera o bloqueio', async () => {
    await register();
    await login();
    for (let i = 0; i < 5; i++) await login('senha-errada');
    await post('forgot-password', { email });
    const token = lastToken();

    expect((await post('reset-password', { token, password: NEW_PASSWORD })).statusCode).toBe(204);
    const user = await findUser();
    expect(user.sessions[0]?.revokedAt).not.toBeNull();
    expect(user.emailVerifiedAt).not.toBeNull();
    expect((await login(NEW_PASSWORD)).statusCode).toBe(200);
    expect((await login(PASSWORD)).statusCode).toBe(401);
  });

  it('o token vale uma vez só, mesmo em usos simultâneos', async () => {
    await register();
    await post('forgot-password', { email });
    const token = lastToken();
    const responses = await Promise.all([
      post('reset-password', { token, password: NEW_PASSWORD }),
      post('reset-password', { token, password: 'senha-do-segundo' }),
    ]);
    expect(responses.map(({ statusCode }) => statusCode).sort()).toEqual([204, 400]);
  });

  it('recusa senha nova curta sem gastar o token', async () => {
    await register();
    await post('forgot-password', { email });
    const token = lastToken();
    expect((await post('reset-password', { token, password: 'curta' })).statusCode).toBe(422);
    expect((await post('reset-password', { token, password: NEW_PASSWORD })).statusCode).toBe(204);
  });

  it('limita os e-mails por destinatário sem mudar a resposta', async () => {
    await register();
    mailer.sent.length = 0;
    for (let i = 0; i < 5; i++) {
      expect((await post('forgot-password', { email })).statusCode).toBe(200);
    }
    expect(mailer.sent).toHaveLength(3);
  });
});

describe('rate limit por IP', () => {
  it.each([
    ['login', 10, () => login('senha-errada', `${randomUUID()}@example.com`)],
    ['register', 10, () => register({ password: 'curta' })],
    ['forgot-password', 5, () => post('forgot-password', { email })],
  ])('%s aceita %i e depois responde 429 com Retry-After', async (path, limit, send) => {
    for (let i = 0; i < limit; i++) expect((await send()).statusCode).not.toBe(429);
    const blocked = await send();
    expect([blocked.statusCode, codeOf(blocked)]).toEqual([429, 'RATE_LIMITED']);
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);

    ip = nextIp();
    expect((await send()).statusCode, `${path} de outro IP`).not.toBe(429);
  });
});

it('nenhuma senha, hash ou token aparece nos logs, nem em caso de erro', async () => {
  logs.length = 0;
  const secrets = new Set([PASSWORD, NEW_PASSWORD, 'senha-errada', 'curta-1']);

  await register();
  secrets.add(lastToken());
  await post('verify-email', { token: lastToken() });
  await post('verify-email', { token: lastToken() });
  await login('senha-errada');
  const tokens = authTokensSchema.parse((await login()).json());
  secrets.add(tokens.accessToken).add(tokens.refreshToken);
  await post('forgot-password', { email });
  secrets.add(lastToken());
  await post('reset-password', { token: lastToken(), password: 'curta-1' });
  await post('reset-password', { token: lastToken(), password: NEW_PASSWORD });

  // Falhas inesperadas do envio e do banco, que registram o erro completo.
  mailer.failure = new Error('fora do ar');
  await post('forgot-password', { email });
  const user = await findUser();
  secrets.add(user.passwordHash);
  await prisma.$executeRaw`ALTER TABLE consents RENAME TO consents_off`;
  try {
    expect((await register({ email: `${randomUUID()}@example.com` })).statusCode).toBe(500);
  } finally {
    await prisma.$executeRaw`ALTER TABLE consents_off RENAME TO consents`;
  }

  const output = logs.join('\n');
  // Garante que o teste está mesmo lendo os logs, inclusive os de erro.
  expect(output).toContain('/v1/auth/login');
  expect(output).toContain('Tarefa falhou');
  expect(output).toContain('Erro não tratado na requisição');
  for (const secret of secrets) expect(output).not.toContain(secret);
  expect(output).not.toContain('$argon2id$');
});
