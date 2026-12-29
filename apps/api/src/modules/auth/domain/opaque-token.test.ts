import { expect, it } from 'vitest';

import { createOpaqueToken, hashOpaqueToken } from './opaque-token.js';

it('gera 256 bits em base64url, sempre diferentes, com o hash SHA-256 do valor', () => {
  const token = createOpaqueToken();
  expect(Buffer.from(token.value, 'base64url')).toHaveLength(32);
  expect(token.value).toMatch(/^[\w-]{43}$/);
  expect(token.hash).toMatch(/^[0-9a-f]{64}$/);
  expect(token.hash).toBe(hashOpaqueToken(token.value));
  expect(createOpaqueToken().value).not.toBe(token.value);
});
