import { randomUUID } from 'node:crypto';
import type { IncomingMessage } from 'node:http';

export const REQUEST_ID_HEADER = 'x-request-id';

/** O id vai para os logs e volta na resposta: só passa um formato curto e sem caracteres especiais. */
const SAFE_REQUEST_ID = /^[\w-]{8,64}$/;

/** Reaproveita o `X-Request-Id` recebido, se for seguro, ou gera outro. */
export function resolveRequestId(req: Pick<IncomingMessage, 'headers'>): string {
  const received = req.headers[REQUEST_ID_HEADER];
  return typeof received === 'string' && SAFE_REQUEST_ID.test(received) ? received : randomUUID();
}
