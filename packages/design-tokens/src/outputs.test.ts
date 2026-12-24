import { describe, expect, it } from 'vitest';

import preset from './tailwind-preset.js';
import { renderThemeCss } from './theme-css.js';
import { colors, fontSize, radius, spacing } from './tokens.js';

describe('tailwind-preset (NativeWind 4)', () => {
  const { extend } = preset.theme;

  it('expõe medidas em px, para não depender do rem do NativeWind', () => {
    expect(extend.spacing['4']).toBe('16px');
    expect(extend.borderRadius.md).toBe('8px');
    expect(extend.fontSize.base).toEqual(['16px', { lineHeight: '24px' }]);
  });

  it('leva todos os tokens', () => {
    expect(extend.colors).toEqual(colors);
    expect(Object.keys(extend.spacing)).toEqual(Object.keys(spacing));
    expect(Object.keys(extend.borderRadius)).toEqual(Object.keys(radius));
    expect(Object.keys(extend.fontSize)).toEqual(Object.keys(fontSize));
  });
});

describe('theme.css (Tailwind 4)', () => {
  const css = renderThemeCss();

  it('declara os tokens dentro de @theme', () => {
    expect(css).toMatch(/@theme \{[\s\S]*\}\n$/);
    for (const [name, value] of Object.entries(colors)) {
      expect(css).toContain(`  --color-${name}: ${value};`);
    }
  });

  it('usa rem em texto e espaçamento, para respeitar o zoom de fonte do navegador', () => {
    expect(css).toContain('  --spacing: 0.25rem;');
    expect(css).toContain('  --text-base: 1rem;');
    expect(css).toContain('  --text-base--line-height: 1.5rem;');
  });

  it('declara raios e pesos', () => {
    expect(css).toContain('  --radius-md: 8px;');
    expect(css).toContain('  --font-weight-bold: 700;');
  });
});
