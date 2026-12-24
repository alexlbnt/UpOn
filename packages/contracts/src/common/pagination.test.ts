import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { cursorPageSchema, cursorQuerySchema } from './pagination.js';

describe('cursorQuerySchema', () => {
  it('usa limit 20 quando não vem na URL', () => {
    expect(cursorQuerySchema.parse({})).toEqual({ limit: 20 });
  });

  it('converte o limit da query string em número', () => {
    expect(cursorQuerySchema.parse({ limit: '50', cursor: 'abc' })).toEqual({
      limit: 50,
      cursor: 'abc',
    });
  });

  it.each([{ limit: '0' }, { limit: '101' }, { limit: '1.5' }, { limit: 'x' }, { cursor: '' }])(
    'recusa %o',
    (query) => {
      expect(cursorQuerySchema.safeParse(query).success).toBe(false);
    },
  );
});

describe('cursorPageSchema', () => {
  const page = cursorPageSchema(z.object({ name: z.string() }));

  it('aceita a última página, com nextCursor null', () => {
    expect(page.safeParse({ data: [{ name: 'a' }], nextCursor: null }).success).toBe(true);
  });

  it('exige nextCursor e valida os itens', () => {
    expect(page.safeParse({ data: [] }).success).toBe(false);
    expect(page.safeParse({ data: [{ name: 1 }], nextCursor: null }).success).toBe(false);
  });
});
