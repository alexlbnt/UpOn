import type { SessionClient } from '@upon/contracts';
import { UserStatus } from '@upon/contracts';

import { accountSuspended, sessionRevoked } from './errors.js';
import { createOpaqueToken } from './opaque-token.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Por este tempo depois da rotação, o refresh anterior ainda é aceito (ADR-014): cobre duas
 * renovações simultâneas e a resposta que se perdeu na rede.
 */
const REUSE_LEEWAY_MS = 10_000;

export interface RefreshableSession {
  client: SessionClient;
  expiresAt: Date;
  /** Primeira vez em que o refresh foi usado. */
  rotatedAt: Date | null;
  revokedAt: Date | null;
  userStatus: UserStatus;
}

/**
 * - `ROTATE`: emite outro par de tokens na mesma família.
 * - `REVOKE_FAMILY`: reuso, sinal de token roubado.
 * - `REJECT`: a sessão já não vale.
 * - `SUSPENDED`: a sessão fica guardada e volta a valer se a conta for reativada.
 */
export type RefreshDecision = 'ROTATE' | 'REVOKE_FAMILY' | 'REJECT' | 'SUSPENDED';

/** `client` é o canal por onde o refresh chegou: corpo (`MOBILE`) ou cookie (`WEB`). */
export function decideRefresh(
  session: RefreshableSession,
  client: SessionClient,
  now: Date,
): RefreshDecision {
  if (session.revokedAt || session.client !== client) return 'REJECT';
  // Antes da validade: o reuso de um token vencido também denuncia o roubo.
  if (session.rotatedAt && now.getTime() - session.rotatedAt.getTime() > REUSE_LEEWAY_MS) {
    return 'REVOKE_FAMILY';
  }
  if (session.expiresAt <= now) return 'REJECT';
  if (session.userStatus === UserStatus.SUSPENDED) return 'SUSPENDED';
  return session.userStatus === UserStatus.ACTIVE ? 'ROTATE' : 'REJECT';
}

/** Conferida a cada requisição autenticada: logout e suspensão valem na hora. */
export function assertSessionUsable<T extends Pick<RefreshableSession, 'revokedAt' | 'userStatus'>>(
  session: T | null,
): asserts session is T {
  if (!session || session.revokedAt) throw sessionRevoked();
  if (session.userStatus === UserStatus.SUSPENDED) throw accountSuspended();
  if (session.userStatus !== UserStatus.ACTIVE) throw sessionRevoked();
}

/** `value` só vai para o cliente; o resto vai para o banco. */
export function issueRefreshToken(ttlDays: number, now: Date) {
  const { value, hash } = createOpaqueToken();
  return {
    value,
    refreshTokenHash: hash,
    expiresAt: new Date(now.getTime() + ttlDays * DAY_MS),
  };
}
