/**
 * @generated pelo Orval a partir de docs/api/openapi.json.
 * Não edite: rode `pnpm api:generate` na raiz.
 */
import type { ErrorCode } from './errorCode.js';
import type { FieldError } from './fieldError.js';

export interface ProblemDetails {
  type: string;
  title: string;
  /**
     * @minimum 400
     * @maximum 599
     */
  status: number;
  detail?: string;
  code: ErrorCode;
  errors?: FieldError[];
}
