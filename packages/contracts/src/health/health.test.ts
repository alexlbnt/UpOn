import { describe, expect, it } from 'vitest';

import { healthResponseSchema } from './health.js';

describe('healthResponseSchema', () => {
  it('aceita o live, sem checks', () => {
    expect(healthResponseSchema.safeParse({ status: 'ok', version: '0.1.0' }).success).toBe(true);
  });

  it('aceita o ready com uma dependência fora do ar', () => {
    const body = { status: 'error', version: '0.1.0', checks: { database: 'error', redis: 'ok' } };
    expect(healthResponseSchema.parse(body)).toEqual(body);
  });

  it('exige a versão da API', () => {
    expect(healthResponseSchema.safeParse({ status: 'ok' }).success).toBe(false);
  });
});
