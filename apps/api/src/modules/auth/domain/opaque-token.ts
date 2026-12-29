import { createHash, randomBytes } from 'node:crypto';

const TOKEN_BYTES = 32;

export interface OpaqueToken {
  /** Só vai para o dono (resposta ou e-mail). Nunca é gravado nem registrado em log. */
  value: string;
  /** É o que fica no banco. */
  hash: string;
}

/** SHA-256 basta: o valor tem 256 bits aleatórios, ao contrário de uma senha. */
export const hashOpaqueToken = (value: string): string =>
  createHash('sha256').update(value).digest('hex');

export function createOpaqueToken(): OpaqueToken {
  const value = randomBytes(TOKEN_BYTES).toString('base64url');
  return { value, hash: hashOpaqueToken(value) };
}
