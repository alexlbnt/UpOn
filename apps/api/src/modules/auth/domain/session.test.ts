import { describe, expect, it } from 'vitest';

import {
  assertSessionUsable,
  decideRefresh,
  issueRefreshToken,
  type RefreshableSession,
} from './session.js';

const now = new Date('2026-12-31T12:00:00.000Z');
const ago = (ms: number) => new Date(now.getTime() - ms);

const session: RefreshableSession = {
  client: 'MOBILE',
  expiresAt: new Date('2027-01-30T12:00:00.000Z'),
  rotatedAt: null,
  revokedAt: null,
  userStatus: 'ACTIVE',
};
const decide = (change: Partial<RefreshableSession>) =>
  decideRefresh({ ...session, ...change }, 'MOBILE', now);

describe('decideRefresh', () => {
  it.each<[string, Partial<RefreshableSession>, string]>([
    ['refresh ainda não usado', {}, 'ROTATE'],
    ['usado há 10 s (corrida ou resposta perdida)', { rotatedAt: ago(10_000) }, 'ROTATE'],
    ['rotacionado por uma chamada que terminou antes desta', { rotatedAt: ago(-50) }, 'ROTATE'],
    ['usado há mais de 10 s', { rotatedAt: ago(10_001) }, 'REVOKE_FAMILY'],
    ['usado e já vencido', { rotatedAt: ago(20_000), expiresAt: now }, 'REVOKE_FAMILY'],
    ['vencido', { expiresAt: now }, 'REJECT'],
    ['revogado', { revokedAt: ago(1) }, 'REJECT'],
    ['revogado logo após a rotação', { rotatedAt: ago(5), revokedAt: ago(1) }, 'REJECT'],
    ['de uma sessão do painel', { client: 'WEB' }, 'REJECT'],
    ['de conta suspensa', { userStatus: 'SUSPENDED' }, 'SUSPENDED'],
    ['de conta excluída', { userStatus: 'DELETED' }, 'REJECT'],
  ])('%s', (_name, change, expected) => {
    expect(decide(change)).toBe(expected);
  });
});

describe('assertSessionUsable', () => {
  it('aceita sessão ativa', () => {
    expect(() => assertSessionUsable({ revokedAt: null, userStatus: 'ACTIVE' })).not.toThrow();
  });

  it.each([
    ['inexistente', null, 'SESSION_REVOKED'],
    ['revogada', { revokedAt: now, userStatus: 'ACTIVE' }, 'SESSION_REVOKED'],
    ['de conta excluída', { revokedAt: null, userStatus: 'DELETED' }, 'SESSION_REVOKED'],
    ['de conta suspensa', { revokedAt: null, userStatus: 'SUSPENDED' }, 'ACCOUNT_SUSPENDED'],
  ] as const)('recusa sessão %s', (_name, value, code) => {
    expect(() => assertSessionUsable(value)).toThrow(expect.objectContaining({ code }));
  });
});

it('issueRefreshToken vale pelos dias configurados e separa o valor do hash', () => {
  const { value, refreshTokenHash, expiresAt } = issueRefreshToken(30, now);
  expect(Buffer.from(value, 'base64url')).toHaveLength(32);
  expect(refreshTokenHash).toMatch(/^[0-9a-f]{64}$/);
  expect(expiresAt).toEqual(new Date('2027-01-30T12:00:00.000Z'));
});
