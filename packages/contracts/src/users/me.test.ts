import { describe, expect, it } from 'vitest';

import { meResponseSchema } from './me.js';

const me = {
  id: '0197a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b',
  name: 'Ana Exemplo',
  email: 'ana@example.com',
  emailVerified: true,
  phone: null,
  platformRole: 'NONE',
  memberships: [],
};

describe('meResponseSchema', () => {
  it('aceita conta sem telefone e sem vínculos', () => {
    expect(meResponseSchema.parse(me)).toEqual(me);
  });

  it('descarta campos que não são do contrato', () => {
    expect(meResponseSchema.parse({ ...me, passwordHash: 'x' })).not.toHaveProperty('passwordHash');
  });
});
