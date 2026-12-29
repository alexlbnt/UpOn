const FREE_ATTEMPTS = 4;
const FIRST_LOCK_SECONDS = 60;
const MAX_LOCK_SECONDS = 60 * 60;

/** Tempo sem tentativas até o contador zerar. */
export const ATTEMPTS_WINDOW_SECONDS = 24 * 60 * 60;

/**
 * Bloqueio progressivo por conta: a partir da 5ª tentativa sem acerto, espera de 1 min, dobrando
 * até 1 h. Vale também para e-mail inexistente, senão o bloqueio revelaria quem tem conta.
 */
export function lockoutSeconds(attempt: number): number {
  if (attempt <= FREE_ATTEMPTS) return 0;
  return Math.min(FIRST_LOCK_SECONDS * 2 ** (attempt - FREE_ATTEMPTS - 1), MAX_LOCK_SECONDS);
}
