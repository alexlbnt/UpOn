import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { configureApiClient } from '@upon/api-client';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { HomeScreen } from './home-screen';

jest.mock('@/shared/lib/env', () => ({
  env: { appVersion: '1.2.3', apiUrl: 'http://api.test' },
}));

const fetchMock = jest.fn<Promise<Response>, [input: RequestInfo | URL, init?: RequestInit]>();
const originalFetch = globalThis.fetch;

const healthy = () => new Response(JSON.stringify({ status: 'ok', version: '9.8.7' }));

function renderHome() {
  // gcTime infinito: o timer do cache seguraria o processo do Jest aberto.
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 47, right: 0, bottom: 34, left: 0 },
      }}
    >
      <QueryClientProvider client={client}>
        <HomeScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
  configureApiClient({ baseUrl: 'http://api.test', appVersion: '1.2.3' });
});

afterAll(() => {
  globalThis.fetch = originalFetch;
});

it('mostra a versão do app e a da API', async () => {
  fetchMock.mockResolvedValue(healthy());
  await renderHome();

  expect(screen.getByText('Versão do app: 1.2.3')).toBeOnTheScreen();
  expect(await screen.findByText('Versão da API: 9.8.7')).toBeOnTheScreen();
  expect(fetchMock.mock.calls[0]?.[0]).toBe('http://api.test/v1/health/live');
});

it('avisa quando a API não responde e permite tentar de novo', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
  await renderHome();

  expect(await screen.findByText('Não foi possível falar com a API.')).toBeOnTheScreen();

  fetchMock.mockResolvedValue(healthy());
  await fireEvent.press(screen.getByRole('button', { name: 'Tentar de novo' }));

  expect(await screen.findByText('Versão da API: 9.8.7')).toBeOnTheScreen();
});
