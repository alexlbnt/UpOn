import { STATUS_CODES } from 'node:http';

import { HttpException } from '@nestjs/common';
import { ErrorCode, type FieldError, type ProblemDetails } from '@upon/contracts';
import { ZodValidationException } from 'nestjs-zod';
import { ZodError } from 'zod';

import { DomainError } from './domain-error.js';

const CODE_BY_STATUS: Partial<Record<number, ErrorCode>> = {
  400: ErrorCode.BAD_REQUEST,
  401: ErrorCode.UNAUTHENTICATED,
  403: ErrorCode.FORBIDDEN,
  404: ErrorCode.NOT_FOUND,
  409: ErrorCode.CONFLICT,
  422: ErrorCode.VALIDATION_FAILED,
  426: ErrorCode.UPGRADE_REQUIRED,
  429: ErrorCode.RATE_LIMITED,
};

/** Status dos erros de domínio. Código novo sem status aqui responde 400. */
const STATUS_BY_CODE: Partial<Record<ErrorCode, number>> = {
  UNAUTHENTICATED: 401,
  TOKEN_EXPIRED: 401,
  SESSION_REVOKED: 401,
  INVALID_CREDENTIALS: 401,
  INVALID_TOKEN: 400,
  ACCOUNT_SUSPENDED: 403,
  RATE_LIMITED: 429,
};

/** Status sem código próprio (413, 415…) mantém o status HTTP e usa o código genérico da faixa. */
const codeFor = (status: number): ErrorCode =>
  CODE_BY_STATUS[status] ?? (status < 500 ? ErrorCode.BAD_REQUEST : ErrorCode.INTERNAL_ERROR);

const problem = (
  status: number,
  detail: string,
  { errors, code = codeFor(status) }: { errors?: FieldError[]; code?: ErrorCode } = {},
): ProblemDetails => ({
  type: 'about:blank',
  title: STATUS_CODES[status] ?? 'Error',
  status,
  detail,
  code,
  ...(errors && { errors }),
});

const toFieldErrors = (error: ZodError): FieldError[] =>
  error.issues.map((issue) => ({
    path: issue.path.map(String).join('.'),
    code: issue.code,
    message: issue.message,
  }));

/** Converte qualquer erro em Problem Details (RFC 9457). Erro 5xx nunca expõe a mensagem interna. */
export function toProblemDetails(exception: unknown): ProblemDetails {
  if (exception instanceof ZodValidationException) {
    const error = exception.getZodError();
    return problem(422, 'Há campos inválidos.', {
      errors: error instanceof ZodError ? toFieldErrors(error) : [],
    });
  }
  if (exception instanceof DomainError) {
    const { code, message } = exception;
    return problem(STATUS_BY_CODE[code] ?? 400, message, { code });
  }
  if (exception instanceof HttpException) {
    const status = exception.getStatus();
    if (status >= 400 && status < 500) return problem(status, exception.message);
    if (status > 500 && status < 600) return problem(status, 'Serviço indisponível no momento.');
  }
  return problem(500, 'Erro interno. Tente novamente.');
}
