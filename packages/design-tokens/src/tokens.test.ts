import { describe, expect, it } from 'vitest';

import { colors } from './tokens.js';

/** Contraste WCAG 2.x entre duas cores #rrggbb. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const palette: Record<string, string> = colors;
const pairs = Object.keys(palette)
  .filter((name) => name.endsWith('-foreground'))
  .map((name) => [name, name.replace('-foreground', '')] as const);

describe('colors', () => {
  it('usa só #rrggbb, formato aceito por CSS e React Native', () => {
    for (const value of Object.values(palette)) expect(value).toMatch(/^#[0-9a-f]{6}$/);
  });

  it.each([...pairs, ['foreground', 'background'], ['muted-foreground', 'background']] as const)(
    '%s sobre %s tem contraste AA (>= 4.5)',
    (text, surface) => {
      expect(contrast(palette[text]!, palette[surface]!)).toBeGreaterThanOrEqual(4.5);
    },
  );
});
