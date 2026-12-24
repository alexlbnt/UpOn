import { describe, expect, it } from 'vitest';

import { centsSchema, idSchema, isoDateTimeSchema } from './primitives.js';

describe('idSchema', () => {
  it('aceita UUID v7', () => {
    expect(idSchema.safeParse('0198c5f0-7b1a-7c3e-9f00-1234567890ab').success).toBe(true);
  });

  it.each(['3f2504e0-4f89-41d3-9a0c-0305e82c3301', '42', ''])('recusa "%s"', (value) => {
    expect(idSchema.safeParse(value).success).toBe(false);
  });
});

describe('isoDateTimeSchema', () => {
  it.each(['2026-12-24T17:05:00Z', '2026-12-24T17:05:00.123Z'])('aceita %s', (value) => {
    expect(isoDateTimeSchema.safeParse(value).success).toBe(true);
  });

  it.each([
    '2026-12-24T14:05:00-03:00',
    '2026-12-24T17:05:00',
    '2026-12-24',
    '2026-02-30T00:00:00Z',
  ])('recusa %s', (value) => {
    expect(isoDateTimeSchema.safeParse(value).success).toBe(false);
  });
});

describe('centsSchema', () => {
  it.each([0, 1234, 2_147_483_647])('aceita %i', (value) => {
    expect(centsSchema.safeParse(value).success).toBe(true);
  });

  it.each([-1, 12.34, '1234', 2_147_483_648])('recusa %s', (value) => {
    expect(centsSchema.safeParse(value).success).toBe(false);
  });
});
