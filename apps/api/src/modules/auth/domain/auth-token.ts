import { createOpaqueToken } from './opaque-token.js';

/** Finalidade do token enviado por e-mail. Igual ao enum do banco. */
export const AuthTokenPurpose = {
  EMAIL_VERIFICATION: 'EMAIL_VERIFICATION',
  PASSWORD_RESET: 'PASSWORD_RESET',
} as const;
export type AuthTokenPurpose = (typeof AuthTokenPurpose)[keyof typeof AuthTokenPurpose];

const HOUR_MS = 60 * 60 * 1000;

const TTL_MS: Record<AuthTokenPurpose, number> = {
  EMAIL_VERIFICATION: 24 * HOUR_MS,
  PASSWORD_RESET: HOUR_MS,
};

/** Parte que vai para o banco. */
export interface AuthTokenRecord {
  purpose: AuthTokenPurpose;
  tokenHash: string;
  expiresAt: Date;
}

export function issueAuthToken(
  purpose: AuthTokenPurpose,
  now: Date,
): { value: string; record: AuthTokenRecord } {
  const { value, hash } = createOpaqueToken();
  const expiresAt = new Date(now.getTime() + TTL_MS[purpose]);
  return { value, record: { purpose, tokenHash: hash, expiresAt } };
}
