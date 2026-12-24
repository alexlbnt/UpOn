import { colors, fontSize, fontWeight, radius, spacingUnit } from './tokens.js';

const rem = (px: number) => `${px / 16}rem`;

/** Gera o `theme.css` do Tailwind 4, consumido pelo painel. */
export function renderThemeCss(): string {
  const variables: [name: string, value: string][] = [
    ...Object.entries(colors).map(([k, v]): [string, string] => [`color-${k}`, v]),
    // O Tailwind 4 calcula toda a escala (p-1, p-2…) a partir deste passo.
    ['spacing', rem(spacingUnit)],
    ...Object.entries(radius).map(([k, v]): [string, string] => [`radius-${k}`, `${v}px`]),
    ...Object.entries(fontSize).flatMap(([k, v]): [string, string][] => [
      [`text-${k}`, rem(v.size)],
      [`text-${k}--line-height`, rem(v.lineHeight)],
    ]),
    ...Object.entries(fontWeight).map(([k, v]): [string, string] => [`font-weight-${k}`, v]),
  ];
  const body = variables.map(([name, value]) => `  --${name}: ${value};`).join('\n');
  return `/* Gerado de src/tokens.ts no build. Não editar. Paleta PROVISÓRIA. */\n@theme {\n${body}\n}\n`;
}
