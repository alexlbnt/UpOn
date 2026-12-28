import { screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { renderApp } from '@/test/render-app';

const heading = (name: string) => screen.findByRole('heading', { level: 1, name });

beforeEach(() => {
  // A página inicial consulta a API; aqui a resposta não importa.
  vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new TypeError('offline')));
});

it.each(['/estabelecimento', '/admin'])('manda o visitante de %s para o login', async (path) => {
  const router = renderApp(path);

  expect(await heading('Entrar')).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/login');
});

it('abre a área do estabelecimento para quem entrou', async () => {
  renderApp('/estabelecimento', { isSignedIn: true });

  expect(await heading('Seu estabelecimento')).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: 'Estabelecimento' })).toBeInTheDocument();
});

it('não abre a administração para quem não é admin da plataforma', async () => {
  const router = renderApp('/admin', { isSignedIn: true });

  expect(await heading('Painel UPON')).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/');
});

it('abre a administração para o admin da plataforma', async () => {
  renderApp('/admin', { isSignedIn: true, isPlatformAdmin: true });

  expect(await heading('Administração da plataforma')).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: 'Administração' })).toBeInTheDocument();
});

it('mostra a página de não encontrada', async () => {
  renderApp('/nao-existe');

  expect(await heading('Página não encontrada')).toBeInTheDocument();
});
