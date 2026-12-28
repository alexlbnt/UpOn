import {
  type ErrorCode,
  errorCodeSchema,
  type FieldError,
  problemDetailsSchema,
} from '@upon/contracts';

interface ApiErrorInit {
  status?: number;
  requestId?: string | undefined;
  body?: unknown;
  cause?: unknown;
}

/** Sem o `code`, validado à parte: apps antigos recebem códigos que ainda não conhecem. */
const problemSchema = problemDetailsSchema.omit({ code: true });

/** Toda falha de uma chamada à API, menos o cancelamento. */
export class ApiError<TBody = unknown> extends Error {
  override readonly name = 'ApiError';
  /** Status HTTP. `undefined` se não houve resposta (sem rede, por exemplo). */
  readonly status: number | undefined;
  /** Código estável do contrato. `undefined`: trate como erro genérico. */
  readonly code: ErrorCode | undefined;
  /** Erros por campo (422). */
  readonly errors: FieldError[];
  /** Id para achar a chamada nos logs da API. */
  readonly requestId: string | undefined;
  /** Corpo recebido, sem validação. `undefined` se não era JSON. */
  readonly body: TBody | undefined;

  constructor({ status, requestId, body, cause }: ApiErrorInit) {
    const problem = problemSchema.safeParse(body).data;
    const fallback = status === undefined ? 'Sem resposta da API' : `Erro HTTP ${status}`;
    super(problem?.detail ?? problem?.title ?? fallback, { cause });
    this.status = status;
    this.code = problem && errorCodeSchema.safeParse((body as { code?: unknown }).code).data;
    this.errors = problem?.errors ?? [];
    this.requestId = requestId;
    this.body = body as TBody | undefined;
  }
}
