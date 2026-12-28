import { ApiError } from './api-error.js';
import { getApiClientConfig } from './config.js';
import { createRequestId } from './request-id.js';

const REQUEST_ID_HEADER = 'X-Request-Id';

/** Tipo de erro dos hooks gerados (o Orval procura este nome). */
export type ErrorType<TBody> = ApiError<TBody>;

/** Mutator do Orval: toda função gerada chama a API por aqui. Devolve o corpo ou lança `ApiError`. */
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { baseUrl, appVersion, getAccessToken } = getApiClientConfig();

  const headers = new Headers(init.headers);
  headers.set('X-App-Version', appVersion);
  if (!headers.has(REQUEST_ID_HEADER)) headers.set(REQUEST_ID_HEADER, createRequestId());
  const token = await getAccessToken?.();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let requestId = headers.get(REQUEST_ID_HEADER) ?? undefined;
  let status: number | undefined;
  let text: string;
  try {
    const response = await fetch(`${baseUrl}${path}`, { ...init, headers });
    status = response.status;
    requestId = response.headers.get(REQUEST_ID_HEADER) ?? requestId;
    text = await response.text();
  } catch (cause) {
    // Cancelamento não é falha: o TanStack Query precisa receber o motivo original.
    if (init.signal?.aborted) throw cause;
    throw new ApiError({ status, requestId, cause });
  }

  const ok = status >= 200 && status < 300;
  if (ok && text === '') return undefined as T;

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch (cause) {
    throw new ApiError({ status, requestId, cause });
  }
  if (!ok) throw new ApiError({ status, requestId, body });
  return body as T;
}
