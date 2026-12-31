import { describe, expect, it } from 'vitest';

import {
  authTokensSchema,
  forgotPasswordRequestSchema,
  loginRequestSchema,
  refreshRequestSchema,
  registerRequestSchema,
  resetPasswordRequestSchema,
} from './auth.js';

const register = {
  name: 'Ana Exemplo',
  email: 'ana@example.com',
  password: 'oito-ou+',
  acceptTerms: true,
  acceptPrivacy: true,
};

describe('registerRequestSchema', () => {
  it('normaliza nome e e-mail e mantém a senha como veio', () => {
    const parsed = registerRequestSchema.parse({
      ...register,
      name: '  Ana Exemplo ',
      email: ' Ana@Example.COM ',
      password: ' com espaços ',
    });
    expect(parsed).toMatchObject({
      name: 'Ana Exemplo',
      email: 'ana@example.com',
      password: ' com espaços ',
    });
  });

  it.each([
    ['senha com 7 caracteres', { password: '1234567' }],
    ['senha longa demais', { password: 'a'.repeat(129) }],
    ['e-mail inválido', { email: 'ana@' }],
    ['nome em branco', { name: '   ' }],
    ['termos não aceitos', { acceptTerms: false }],
    ['privacidade não aceita', { acceptPrivacy: undefined }],
  ])('recusa %s', (_name, change) => {
    expect(registerRequestSchema.safeParse({ ...register, ...change }).success).toBe(false);
  });
});

it('o login não aplica a política de tamanho mínimo, para o erro continuar genérico', () => {
  const login = { email: 'ana@example.com', password: 'curta', client: 'MOBILE' };
  expect(loginRequestSchema.safeParse(login).success).toBe(true);
});

it('a senha nova segue a mesma política do cadastro', () => {
  const token = 'a'.repeat(43);
  expect(resetPasswordRequestSchema.safeParse({ token, password: '1234567' }).success).toBe(false);
  expect(resetPasswordRequestSchema.safeParse({ token, password: '12345678' }).success).toBe(true);
});

it('normaliza o e-mail também na recuperação', () => {
  expect(forgotPasswordRequestSchema.parse({ email: 'ANA@example.com ' }).email).toBe(
    'ana@example.com',
  );
});

it('o refresh token é opcional: no painel ele só trafega no cookie', () => {
  expect(refreshRequestSchema.parse({})).toEqual({});
  expect(refreshRequestSchema.safeParse({ refreshToken: '' }).success).toBe(false);
  expect(authTokensSchema.safeParse({ accessToken: 'a', expiresIn: 900 }).success).toBe(true);
});
