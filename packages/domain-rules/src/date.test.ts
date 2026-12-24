import { describe, expect, it } from 'vitest';

import { formatDate, formatDateTime } from './date.js';

describe('formatDate', () => {
  it('mostra o dia de São Paulo, que pode ser o anterior ao dia em UTC', () => {
    expect(formatDate('2026-12-25T02:59:59Z')).toBe('24/12/2026');
    expect(formatDate('2026-12-25T03:00:00Z')).toBe('25/12/2026');
  });

  it('aceita Date', () => {
    expect(formatDate(new Date(Date.UTC(2026, 0, 5, 12)))).toBe('05/01/2026');
  });
});

describe('formatDateTime', () => {
  it('converte de UTC para o horário de São Paulo', () => {
    expect(formatDateTime('2026-12-24T17:05:00.000Z')).toBe('24/12/2026 14:05');
  });

  it('mostra a meia-noite como 00:00, não 24:00', () => {
    expect(formatDateTime('2026-12-25T03:00:00Z')).toBe('25/12/2026 00:00');
  });

  it('respeita o horário de verão que existia em 2018', () => {
    expect(formatDateTime('2018-12-24T17:00:00Z')).toBe('24/12/2018 15:00');
  });
});

describe('entrada inválida', () => {
  it.each(['', 'ontem', '2026-13-40T00:00:00Z'])('recusa "%s"', (value) => {
    expect(() => formatDate(value)).toThrow(RangeError);
  });

  it('recusa data sem fuso, que seria lida no fuso do aparelho', () => {
    expect(() => formatDateTime('2026-12-24T17:05:00')).toThrow(RangeError);
  });

  it('recusa Date inválido', () => {
    expect(() => formatDate(new Date(Number.NaN))).toThrow(RangeError);
  });
});
