import { createPublicKey, generateKeyPairSync } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { apiEnvSchema, parseEnv, workerEnvSchema } from './env.js';

const pem = (namedCurve: string) =>
  generateKeyPairSync('ec', { namedCurve })
    .privateKey.export({ type: 'pkcs8', format: 'pem' })
    .toString();
const base64 = (value: string) => Buffer.from(value).toString('base64');
const publicPem = (privatePem: string) =>
  createPublicKey(privatePem).export({ type: 'spki', format: 'pem' }).toString();
const jwtKey = pem('P-256');
const otherPublicKey = publicPem(pem('P-256'));

const valid = {
  NODE_ENV: 'production',
  PORT: '3000',
  CORS_ORIGINS: 'https://painel.example.com, http://localhost:5173',
  DATABASE_URL: 'postgresql://upon:upon@localhost:5433/upon',
  REDIS_URL: 'redis://localhost:6379',
  WEB_BASE_URL: 'https://painel.example.com',
  MAIL_FROM: 'UPON <nao-responda@example.com>',
  RESEND_API_KEY: 'chave-de-teste',
  JWT_PRIVATE_KEY: base64(jwtKey),
  JWT_ACTIVE_KID: 'teste-1',
};

describe('parseEnv', () => {
  it('converte porta e origens e aplica o nível de log padrão', () => {
    expect(parseEnv(apiEnvSchema, valid)).toEqual({
      NODE_ENV: 'production',
      APP_ENV: 'production',
      LOG_LEVEL: 'info',
      PORT: 3000,
      CORS_ORIGINS: ['https://painel.example.com', 'http://localhost:5173'],
      DATABASE_URL: valid.DATABASE_URL,
      REDIS_URL: valid.REDIS_URL,
      TRUST_PROXY: false,
      WEB_BASE_URL: valid.WEB_BASE_URL,
      MAIL_FROM: valid.MAIL_FROM,
      RESEND_API_KEY: valid.RESEND_API_KEY,
      MAILPIT_URL: 'http://localhost:8025',
      JWT_PRIVATE_KEY: jwtKey,
      JWT_PUBLIC_KEYS: {},
      JWT_ACTIVE_KID: 'teste-1',
      JWT_ISSUER: 'upon-api',
      JWT_ACCESS_TTL_SECONDS: 900,
      REFRESH_TOKEN_TTL_DAYS: 30,
    });
  });

  it('separa staging de produção e trata APP_ENV vazia como ausente', () => {
    expect(parseEnv(apiEnvSchema, { ...valid, APP_ENV: 'staging' }).APP_ENV).toBe('staging');
    expect(parseEnv(apiEnvSchema, { ...valid, APP_ENV: '' }).APP_ENV).toBe('production');
  });

  it('lista todas as variáveis ausentes de uma vez', () => {
    expect(() => parseEnv(apiEnvSchema, {})).toThrow(
      /NODE_ENV: variável obrigatória ausente\n.*PORT: .*ausente\n.*CORS_ORIGINS: .*ausente\n.*DATABASE_URL: .*ausente/,
    );
  });

  it.each([
    ['PORT', ''],
    ['PORT', '70000'],
    ['CORS_ORIGINS', ''],
    ['CORS_ORIGINS', '*'],
    ['CORS_ORIGINS', 'https://painel.example.com/'],
    ['APP_ENV', 'homolog'],
    ['DATABASE_URL', ''],
    ['DATABASE_URL', 'mysql://localhost/upon'],
    ['REDIS_URL', 'http://localhost:6379'],
    ['WEB_BASE_URL', 'painel.example.com'],
    ['TRUST_PROXY', 'sim'],
    ['JWT_PRIVATE_KEY', ''],
    ['JWT_PRIVATE_KEY', base64('não é uma chave')],
    ['JWT_PRIVATE_KEY', base64(pem('P-384'))],
    ['JWT_ACCESS_TTL_SECONDS', '0'],
  ])('recusa %s=%j', (name, value) => {
    expect(() => parseEnv(apiEnvSchema, { ...valid, [name]: value })).toThrow(name);
  });

  it('aceita curinga de subdomínio (previews do painel) só fora de produção', () => {
    const CORS_ORIGINS = 'https://upon.pages.dev,https://*.upon.pages.dev';
    expect(
      parseEnv(apiEnvSchema, { ...valid, APP_ENV: 'staging', CORS_ORIGINS }).CORS_ORIGINS,
    ).toEqual(['https://upon.pages.dev', 'https://*.upon.pages.dev']);
    expect(() => parseEnv(apiEnvSchema, { ...valid, APP_ENV: 'production', CORS_ORIGINS })).toThrow(
      'CORS_ORIGINS',
    );
    // Sem APP_ENV vale o NODE_ENV, que é production.
    expect(() => parseEnv(apiEnvSchema, { ...valid, CORS_ORIGINS })).toThrow('CORS_ORIGINS');
  });

  it.each([
    'https://*',
    'https://*.pages.dev',
    'https://a.*.upon.pages.dev',
    'https://*.*.upon.pages.dev',
    'http://*.upon.pages.dev',
  ])('recusa o curinga %s mesmo em staging', (CORS_ORIGINS) => {
    expect(() => parseEnv(apiEnvSchema, { ...valid, APP_ENV: 'staging', CORS_ORIGINS })).toThrow(
      'CORS_ORIGINS',
    );
  });

  it('exige a chave do Resend só em staging e produção', () => {
    for (const APP_ENV of ['staging', 'production']) {
      const env = { ...valid, APP_ENV, RESEND_API_KEY: '' };
      expect(() => parseEnv(apiEnvSchema, env)).toThrow('RESEND_API_KEY');
    }
    const dev = { ...valid, NODE_ENV: 'development', RESEND_API_KEY: '' };
    expect(parseEnv(apiEnvSchema, dev).RESEND_API_KEY).toBeUndefined();
  });

  it('lê as chaves públicas extras da rotação', () => {
    const JWT_PUBLIC_KEYS = JSON.stringify({ 'teste-0': base64(otherPublicKey) });
    expect(parseEnv(apiEnvSchema, { ...valid, JWT_PUBLIC_KEYS }).JWT_PUBLIC_KEYS).toEqual({
      'teste-0': otherPublicKey,
    });
    expect(parseEnv(apiEnvSchema, { ...valid, JWT_PUBLIC_KEYS: '' }).JWT_PUBLIC_KEYS).toEqual({});
  });

  it.each([
    ['texto que não é JSON', 'teste-0'],
    ['lista', '[]'],
    ['valor que não é chave', JSON.stringify({ 'teste-0': base64('nada') })],
    ['curva diferente', JSON.stringify({ 'teste-0': base64(publicPem(pem('P-384'))) })],
    ['chave privada', JSON.stringify({ 'teste-0': base64(jwtKey) })],
    ['kid da chave ativa', JSON.stringify({ 'teste-1': base64(otherPublicKey) })],
  ])('recusa JWT_PUBLIC_KEYS com %s', (_name, JWT_PUBLIC_KEYS) => {
    expect(() => parseEnv(apiEnvSchema, { ...valid, JWT_PUBLIC_KEYS })).toThrow('JWT_PUBLIC_KEYS');
  });

  it('não mostra o valor recusado', () => {
    expect(() => parseEnv(apiEnvSchema, { ...valid, PORT: 'segredo' })).toThrow(
      expect.not.objectContaining({ message: expect.stringContaining('segredo') as string }),
    );
  });

  it('o worker não exige porta, CORS nem banco', () => {
    expect(parseEnv(workerEnvSchema, { NODE_ENV: 'production' }).APP_ENV).toBe('production');
  });
});
