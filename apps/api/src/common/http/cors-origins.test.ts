import { describe, expect, it } from 'vitest';

import { isAllowedOrigin, toCorsMatchers } from './cors-origins.js';

const preview = ['https://*.upon.pages.dev'];

describe('toCorsMatchers e isAllowedOrigin', () => {
  it('mantém a origem exata como texto', () => {
    expect(toCorsMatchers(['https://painel.example.com'])).toEqual(['https://painel.example.com']);
    expect(isAllowedOrigin(['https://painel.example.com'], 'https://painel.example.com')).toBe(
      true,
    );
  });

  it.each(['https://pr-12.upon.pages.dev', 'https://a1b2c3d4.upon.pages.dev'])(
    'curinga aceita %s',
    (origin) => {
      expect(isAllowedOrigin(preview, origin)).toBe(true);
    },
  );

  it.each([
    'https://upon.pages.dev',
    'http://pr-12.upon.pages.dev',
    'https://a.b.upon.pages.dev',
    'https://evil-upon.pages.dev',
    'https://pr-12.uponxpages.dev',
    'https://pr-12.upon.pages.dev.evil.com',
    'https://evil.com/.upon.pages.dev',
    'https://pr-12.upon.pages.dev:8443',
  ])('curinga recusa %s', (origin) => {
    expect(isAllowedOrigin(preview, origin)).toBe(false);
  });
});
