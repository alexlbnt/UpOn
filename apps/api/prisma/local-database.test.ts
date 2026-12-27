import { describe, expect, it } from 'vitest';

import { assertLocalDatabase } from './local-database.ts';

describe('assertLocalDatabase', () => {
  it.each(['localhost:5433', '127.0.0.1:5433', '[::1]:5433'])('aceita %s', (host) => {
    const url = `postgresql://upon:upon@${host}/upon`;
    expect(assertLocalDatabase('DATABASE_URL', url)).toBe(url);
  });

  it.each([
    undefined,
    '',
    'nada',
    'postgresql://u:segredo@db.example.com:5432/upon',
    'postgresql://u:segredo@localhost.example.com/upon',
    'postgresql://u:segredo@localhost/upon?host=db.example.com',
  ])('recusa %j sem mostrar o valor', (url) => {
    expect(() => assertLocalDatabase('DATABASE_URL', url)).toThrow(
      /^DATABASE_URL precisa apontar para um banco local \(localhost\)\.$/,
    );
  });
});
