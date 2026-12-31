import { createHmac, generateKeyPairSync, randomUUID } from 'node:crypto';

import type { ConfigService } from '@nestjs/config';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { describe, expect, it } from 'vitest';

import type { ApiEnv } from '../../../infra/config/env.js';
import { JwtAccessTokenVerifier } from './jwt-access-token-verifier.js';

const keyPair = () => {
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  return {
    privateKey: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
    publicKey: publicKey.export({ type: 'spki', format: 'pem' }).toString(),
  };
};
const active = keyPair();
const previous = keyPair();

const env: Partial<ApiEnv> = {
  JWT_PRIVATE_KEY: active.privateKey,
  JWT_ACTIVE_KID: 'atual',
  JWT_PUBLIC_KEYS: { anterior: previous.publicKey },
  JWT_ISSUER: 'upon-api',
};
const config = { get: (name: keyof ApiEnv) => env[name] };
const verifier = new JwtAccessTokenVerifier(
  new JwtService(),
  config as unknown as ConfigService<ApiEnv, true>,
);

const userId = randomUUID();
const sessionId = randomUUID();
const sign = (options: JwtSignOptions = {}, payload: object = { sid: sessionId }) =>
  new JwtService().sign(payload, {
    algorithm: 'ES256',
    privateKey: active.privateKey,
    keyid: 'atual',
    issuer: 'upon-api',
    subject: userId,
    expiresIn: 60,
    ...options,
  });

const withCode = (code: string): unknown => expect.objectContaining({ code });

describe('JwtAccessTokenVerifier', () => {
  it('aceita a chave ativa e a anterior, durante a rotação', async () => {
    const old = sign({ keyid: 'anterior', privateKey: previous.privateKey });
    await expect(verifier.verify(sign())).resolves.toEqual({ userId, sessionId });
    await expect(verifier.verify(old)).resolves.toEqual({ userId, sessionId });
  });

  it('distingue o token vencido', async () => {
    await expect(verifier.verify(sign({ expiresIn: -1 }))).rejects.toEqual(
      withCode('TOKEN_EXPIRED'),
    );
  });

  it.each([
    ['texto qualquer', () => 'nada'],
    ['kid desconhecida', () => sign({ keyid: 'outra' })],
    ['kid que é nome de propriedade de objeto', () => sign({ keyid: 'constructor' })],
    ['assinado pela chave de outra kid', () => sign({ keyid: 'anterior' })],
    [
      'vencido e com assinatura errada',
      () => sign({ privateKey: previous.privateKey, expiresIn: -1 }),
    ],
    ['outro emissor', () => sign({ issuer: 'outro' })],
    ['sem sid', () => sign({}, {})],
    [
      'HS256 usando a chave pública como segredo',
      () => {
        const part = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
        const exp = Math.floor(Date.now() / 1000) + 60;
        const body = `${part({ alg: 'HS256', kid: 'atual' })}.${part({ sub: userId, sid: sessionId, iss: 'upon-api', exp })}`;
        const mac = createHmac('sha256', active.publicKey).update(body).digest('base64url');
        return `${body}.${mac}`;
      },
    ],
  ])('recusa: %s', async (_name, token) => {
    await expect(verifier.verify(token())).rejects.toEqual(withCode('UNAUTHENTICATED'));
  });
});
