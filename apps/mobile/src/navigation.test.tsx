import { screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { useSession } from '@/session';

// O Jest não processa CSS.
jest.mock('../global.css', () => ({}));
jest.mock('@/session');
jest.mock('@sentry/react-native', () => ({
  init: jest.fn(),
  wrap: (component: unknown) => component,
}));
jest.mock('@/shared/lib/env', () => ({
  env: { appVersion: '1.2.3', apiUrl: 'http://api.test' },
}));

const open = async (initialUrl: string, isSignedIn: boolean, hasMerchantAccess: boolean) => {
  jest.mocked(useSession).mockReturnValue({ isSignedIn, hasMerchantAccess });
  await renderRouter('./app', { initialUrl });
};

const originalFetch = globalThis.fetch;
beforeAll(() => {
  globalThis.fetch = jest.fn(() => new Promise<Response>(() => {}));
});
afterAll(() => {
  globalThis.fetch = originalFetch;
});

it.each([
  ['com barra', 'exp://192.168.0.10:8081/'],
  ['sem barra, como o Expo Go abre', 'exp://192.168.0.10:8081'],
])('abre na tela inicial: URL %s', async (_name, url) => {
  await open(url, false, false);
  expect(screen).toHavePathname('/');
  expect(screen.getByText('Versão do app: 1.2.3')).toBeOnTheScreen();
});

it.each([
  ['visitante vê o login', '/login', false, false, 'Entrar'],
  ['consumidor vê a carteira', '/wallet', true, false, 'Em construção.'],
  ['lojista vê a validação', '/scan', true, true, 'Validar cupom'],
])('%s', async (_name, url, isSignedIn, hasMerchantAccess, text) => {
  await open(url, isSignedIn, hasMerchantAccess);
  expect(screen.getByText(text)).toBeOnTheScreen();
});

it.each([
  ['visitante que tenta a carteira cai no login', '/wallet', false, '/login'],
  ['consumidor sem vínculo que tenta a validação volta ao início', '/scan', true, '/'],
  ['quem já entrou e tenta o login volta ao início', '/login', true, '/'],
])('%s', async (_name, url, isSignedIn, destination) => {
  await open(url, isSignedIn, false);
  expect(screen).toHavePathname(destination);
});
