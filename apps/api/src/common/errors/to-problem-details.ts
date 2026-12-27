import { STATUS_CODES } from 'node:http';

import { HttpException } from '@nestjs/common';
import { ErrorCode, type FieldError, type ProblemDetails } from '@upon/contracts';
import { ZodValidationException } from 'nestjs-zod';
import { ZodError } from 'zod';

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

/** Status sem código próprio (413, 415…) mantém o status HTTP e usa o código genérico da faixa. */
const codeFor = (status: number): ErrorCode =>
  CODE_BY_STATUS[status] ?? (status < 500 ? ErrorCode.BAD_REQUEST : ErrorCode.INTERNAL_ERROR);

const problem = (status: number, detail: string, errors?: FieldError[]): ProblemDetails => ({
  type: 'about:blank',
  title: STATUS_CODES[status] ?? 'Error',
  status,
  detail,
  code: codeFor(status),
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
    return problem(
      422,
      'Há campos inválidos.',
      error instanceof ZodError ? toFieldErrors(error) : [],
    );
  }
  if (exception instanceof HttpException) {
    const status = exception.getStatus();
    if (status >= 400 && status < 500) return problem(status, exception.message);
    if (status > 500 && status < 600) return problem(status, 'Serviço indisponível no momento.');
  }
  return problem(500, 'Erro interno. Tente novamente.');
}
