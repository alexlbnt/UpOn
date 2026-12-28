import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@upon/api-client';

const MAX_RETRIES = 2;

/** Erro 4xx não muda se a chamada for repetida. */
function shouldRetry(failureCount: number, error: Error): boolean {
  const isClientError =
    error instanceof ApiError && error.status !== undefined && error.status < 500;
  return !isClientError && failureCount < MAX_RETRIES;
}

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: shouldRetry } },
});
