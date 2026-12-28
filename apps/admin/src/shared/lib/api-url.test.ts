import { expect, it } from 'vitest';

import { resolveApiUrl } from './api-url';

it('usa a API local quando a variável não foi definida', () => {
  expect(resolveApiUrl(undefined)).toBe('http://localhost:3000');
  expect(resolveApiUrl('')).toBe('http://localhost:3000');
});

it('usa a URL definida', () => {
  expect(resolveApiUrl('https://api.example.com', { required: true })).toBe(
    'https://api.example.com',
  );
});

it('falha se a URL for obrigatória e faltar', () => {
  expect(() => resolveApiUrl('', { required: true })).toThrow('Defina VITE_API_URL');
});

it('recusa URL sem protocolo', () => {
  expect(() => resolveApiUrl('api.example.com')).toThrow('VITE_API_URL inválida');
});
