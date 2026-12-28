import type { HealthResponse, ProblemDetails } from '@upon/contracts';
import { QueryClient } from '@tanstack/react-query';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';

import {
  type ApiError,
  configureApiClient,
  getHealthLiveQueryOptions,
  useHealthLive,
} from './index.js';

/** O uso real numa tela. Não é executado: só os tipos interessam. */
const _useLive = () => useHealthLive();
type LiveResult = ReturnType<typeof _useLive>;

describe('hook gerado do /health', () => {
  it('é tipado como o contrato', () => {
    expectTypeOf<NonNullable<LiveResult['data']>>().toEqualTypeOf<HealthResponse>();
    expectTypeOf<NonNullable<LiveResult['error']>>().toEqualTypeOf<ApiError<ProblemDetails>>();
  });

  it('chama a rota pelo mutator', async () => {
    const health: HealthResponse = { status: 'ok', version: '1.0.0' };
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(health)));
    vi.stubGlobal('fetch', fetchMock);
    configureApiClient({ baseUrl: 'http://localhost:3000', appVersion: '0.0.0' });

    await expect(new QueryClient().fetchQuery(getHealthLiveQueryOptions())).resolves.toEqual(
      health,
    );
    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://localhost:3000/v1/health/live');
  });
});
