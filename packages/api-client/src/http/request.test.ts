import { ErrorCode } from '@upon/contracts';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from './api-error.js';
import { configureApiClient } from './config.js';
import { request } from './request.js';

const fetchMock = vi.fn<typeof fetch>();

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });

const sent = () => {
  const [url, init] = fetchMock.mock.calls[0] ?? [];
  return { url, init, headers: new Headers(init?.headers) };
};

/** Executa a chamada e devolve o erro lançado. */
const failure = async (promise: Promise<unknown>): Promise<ApiError> => {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
};

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  configureApiClient({ baseUrl: 'https://api.test/', appVersion: '1.2.3' });
});

describe('requisição', () => {
  it('junta a baseUrl e envia versão e id', async () => {
    fetchMock.mockResolvedValue(json(200, { ok: true }));
    await expect(request('/v1/x', { method: 'GET' })).resolves.toEqual({ ok: true });
    expect(sent().url).toBe('https://api.test/v1/x');
    expect(sent().init?.method).toBe('GET');
    expect(sent().headers.get('x-app-version')).toBe('1.2.3');
    // Formato aceito pela API (`resolveRequestId`).
    expect(sent().headers.get('x-request-id')).toMatch(/^[\w-]{8,64}$/);
    expect(sent().headers.has('authorization')).toBe(false);
  });

  it('gera o id sem crypto.randomUUID (Hermes, http em rede local)', async () => {
    vi.stubGlobal('crypto', undefined);
    fetchMock.mockResolvedValue(json(200, {}));
    await request('/v1/x');
    expect(sent().headers.get('x-request-id')).toMatch(/^[\w-]{8,64}$/);
  });

  it('busca o token a cada chamada, síncrono ou não', async () => {
    const getAccessToken = vi
      .fn<() => string | null | Promise<string | null>>()
      .mockReturnValueOnce('a')
      .mockResolvedValueOnce('b')
      .mockReturnValueOnce(null);
    configureApiClient({ baseUrl: 'https://api.test', appVersion: '1', getAccessToken });
    fetchMock.mockImplementation(() => Promise.resolve(json(200, {})));
    for (let i = 0; i < 3; i++) await request('/v1/x');
    const tokens = fetchMock.mock.calls.map(([, init]) =>
      new Headers(init?.headers).get('authorization'),
    );
    expect(tokens).toEqual(['Bearer a', 'Bearer b', null]);
  });

  it('preserva os cabeçalhos da chamada', async () => {
    fetchMock.mockResolvedValue(json(200, {}));
    await request('/v1/x', { headers: { 'Idempotency-Key': 'k', 'X-Request-Id': 'meu-id-123' } });
    expect(sent().headers.get('idempotency-key')).toBe('k');
    expect(sent().headers.get('x-request-id')).toBe('meu-id-123');
  });
});

describe('resposta', () => {
  it('204 devolve undefined', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    await expect(request('/v1/x')).resolves.toBeUndefined();
  });

  it('2xx que não é JSON (portal de Wi-Fi) vira ApiError', async () => {
    fetchMock.mockResolvedValue(new Response('<html>', { status: 200 }));
    expect(await failure(request('/v1/x'))).toMatchObject({ status: 200, code: undefined });
  });
});

describe('erro', () => {
  const problem = {
    type: 'about:blank',
    title: 'Unprocessable Content',
    status: 422,
    detail: 'Há campos inválidos.',
    code: ErrorCode.VALIDATION_FAILED,
    errors: [{ path: 'email', code: 'invalid_format', message: 'inválido' }],
  };

  it('interpreta Problem Details', async () => {
    fetchMock.mockResolvedValue(json(422, problem, { 'x-request-id': 'da-api-123' }));
    expect(await failure(request('/v1/x'))).toMatchObject({
      name: 'ApiError',
      message: 'Há campos inválidos.',
      status: 422,
      code: 'VALIDATION_FAILED',
      errors: problem.errors,
      requestId: 'da-api-123',
      body: problem,
    });
  });

  it('código desconhecido vira erro genérico, sem perder o resto', async () => {
    fetchMock.mockResolvedValue(json(409, { ...problem, status: 409, code: 'DO_FUTURO' }));
    expect(await failure(request('/v1/x'))).toMatchObject({
      status: 409,
      code: undefined,
      message: 'Há campos inválidos.',
      body: { code: 'DO_FUTURO' },
    });
  });

  it('corpo de erro que não é Problem Details fica em body', async () => {
    const health = { status: 'error', version: '1', checks: { database: 'error' } };
    fetchMock.mockResolvedValue(json(503, health));
    expect(await failure(request('/v1/x'))).toMatchObject({
      status: 503,
      code: undefined,
      errors: [],
      body: health,
    });
  });

  it('corpo que não é JSON (página de erro do proxy) não esconde o status', async () => {
    fetchMock.mockResolvedValue(new Response('<html>', { status: 502 }));
    expect(await failure(request('/v1/x'))).toMatchObject({ status: 502, body: undefined });
  });

  it('falha de rede vira ApiError sem status, com o id enviado', async () => {
    const cause = new TypeError('Failed to fetch');
    fetchMock.mockRejectedValue(cause);
    const error = await failure(request('/v1/x'));
    expect(error).toMatchObject({ status: undefined, code: undefined, cause });
    expect(error.requestId).toBe(sent().headers.get('x-request-id'));
  });

  it('cancelamento passa sem ser convertido', async () => {
    const controller = new AbortController();
    controller.abort();
    fetchMock.mockRejectedValue(controller.signal.reason);
    await expect(request('/v1/x', { signal: controller.signal })).rejects.toBe(
      controller.signal.reason,
    );
  });
});

describe('sem configuração', () => {
  it('avisa em vez de chamar uma URL errada', async () => {
    vi.resetModules();
    const fresh = await import('./request.js');
    await expect(fresh.request('/v1/x')).rejects.toThrow('configureApiClient');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
