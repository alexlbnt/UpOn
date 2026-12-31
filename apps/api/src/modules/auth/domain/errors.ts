import { ErrorCode } from '@upon/contracts';

import { DomainError } from '../../../common/errors/domain-error.js';

/** Igual para e-mail inexistente, senha errada e conta excluída. */
export const invalidCredentials = () =>
  new DomainError(ErrorCode.INVALID_CREDENTIALS, 'E-mail ou senha inválidos.');

/** Igual para token inexistente, vencido e já usado. */
export const invalidToken = () =>
  new DomainError(ErrorCode.INVALID_TOKEN, 'Link inválido ou vencido. Peça um novo.');

/** Só depois da senha conferida: antes disso, revelaria que a conta existe. */
export const accountSuspended = () =>
  new DomainError(ErrorCode.ACCOUNT_SUSPENDED, 'Conta suspensa. Fale com o suporte.');

export const tooManyAttempts = (retryAfterSeconds: number) =>
  new DomainError(
    ErrorCode.RATE_LIMITED,
    'Muitas tentativas. Tente de novo mais tarde.',
    retryAfterSeconds,
  );

/** Sem token, ou token que esta API não emitiu. */
export const unauthenticated = () =>
  new DomainError(ErrorCode.UNAUTHENTICATED, 'Entre na sua conta para continuar.');

/** Só para o access token. O cliente deve renovar e repetir a chamada. */
export const tokenExpired = () =>
  new DomainError(ErrorCode.TOKEN_EXPIRED, 'Token de acesso vencido.');

/** Sessão encerrada, ou refresh vencido, desconhecido ou reusado. O cliente deve ir para o login. */
export const sessionRevoked = () =>
  new DomainError(ErrorCode.SESSION_REVOKED, 'Sua sessão terminou. Entre de novo.');
