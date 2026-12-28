import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { configureApiClient } from '@upon/api-client';
import { beforeEach, expect, it, vi } from 'vitest';

import { renderApp } from '@/test/render-app';

const fetchMock = vi.fn<typeof fetch>();
const healthy = () => new Response(JSON.stringify({ status: 'ok', version: '9.8.7' }));

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  configureApiClient({ baseUrl: 'http://api.test', appVersion: '1.2.3' });
});

it('mostra a versão do painel e a da API', async () => {
  fetchMock.mockResolvedValue(healthy());
  renderApp('/');

  expect(await screen.findByText('Versão da API: 9.8.7')).toBeInTheDocument();
  expect(screen.getByText(`Versão do painel: ${__APP_VERSION__}`)).toBeInTheDocument();
  expect(fetchMock.mock.calls[0]?.[0]).toBe('http://api.test/v1/health/live');
});

it('avisa quando a API não responde e permite tentar de novo', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
  renderApp('/');

  expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível falar com a API');

  fetchMock.mockResolvedValue(healthy());
  await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

  expect(await screen.findByText('Versão da API: 9.8.7')).toBeInTheDocument();
});
