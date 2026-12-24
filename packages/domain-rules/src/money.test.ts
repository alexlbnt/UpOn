import { describe, expect, it } from 'vitest';

import { formatCents } from './money.js';

describe('formatCents', () => {
  it.each([
    [0, 'R$ 0,00'],
    [5, 'R$ 0,05'],
    [1234, 'R$ 12,34'],
    [99_999, 'R$ 999,99'],
    [100_000, 'R$ 1.000,00'],
    [123_456_789, 'R$ 1.234.567,89'],
    [-1234, '-R$ 12,34'],
  ])('formata %i centavos como %s', (cents, expected) => {
    expect(formatCents(cents)).toBe(expected);
  });

  it.each([12.5, Number.NaN, Number.POSITIVE_INFINITY])('recusa %s, que não é inteiro', (cents) => {
    expect(() => formatCents(cents)).toThrow(RangeError);
  });
});
