import { z } from 'zod';

/**
 * Códigos de erro da API. São estáveis: apps antigos dependem deles, então um
 * código publicado não muda de nome nem de significado.
 */
export const errorCodeSchema = z
  .enum([
    // Genéricos
    'BAD_REQUEST',
    'UNAUTHENTICATED',
    'FORBIDDEN',
    'NOT_FOUND',
    'CONFLICT',
    'VALIDATION_FAILED',
    'UPGRADE_REQUIRED',
    'RATE_LIMITED',
    'INTERNAL_ERROR',
    // Autenticação
    'INVALID_CREDENTIALS',
    'INVALID_TOKEN',
    'ACCOUNT_SUSPENDED',
    'TOKEN_EXPIRED',
    'SESSION_REVOKED',
    // Resgate e validação
    'CLAIM_LIMIT_REACHED',
    'REDEMPTION_CODE_EXPIRED',
  ])
  .meta({ id: 'ErrorCode' });
export type ErrorCode = z.infer<typeof errorCodeSchema>;

/** Acesso por nome: `ErrorCode.NOT_FOUND`. */
export const ErrorCode = errorCodeSchema.enum;
