import { describe, expect, it } from 'vitest';

import { apiEnvSchema, parseEnv, workerEnvSchema } from './env.js';

const valid = {
  NODE_ENV: 'production',
  PORT: '3000',
  CORS_ORIGINS: 'https://painel.example.com, http://localhost:5173',
  DATABASE_URL: 'postgresql://upon:upon@localhost:5433/upon',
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

  it('não mostra o valor recusado', () => {
    expect(() => parseEnv(apiEnvSchema, { ...valid, PORT: 'segredo' })).toThrow(
      expect.not.objectContaining({ message: expect.stringContaining('segredo') as string }),
    );
  });

  it('o worker não exige porta, CORS nem banco', () => {
    expect(parseEnv(workerEnvSchema, { NODE_ENV: 'production' }).APP_ENV).toBe('production');
  });
});
