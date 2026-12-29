import type { ErrorCode } from '@upon/contracts';

/**
 * Erro previsto por uma regra de negócio. O domínio não conhece HTTP: o status de cada `code` fica
 * em `to-problem-details.ts`. A mensagem chega ao cliente, então nunca leva dado sensível.
 */
export class DomainError extends Error {
  override readonly name = 'DomainError';

  constructor(
    readonly code: ErrorCode,
    message: string,
    /** Espera sugerida ao cliente (cabeçalho `Retry-After`). */
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
  }
}
