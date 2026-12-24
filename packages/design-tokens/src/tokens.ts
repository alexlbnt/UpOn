/**
 * PROVISÓRIO: paleta neutra, só para construir as telas. A marca do UPON ainda
 * não foi definida (dúvida D13); quando for, os valores mudam aqui e os nomes ficam.
 *
 * Os nomes de cor seguem a convenção do shadcn/ui, usado no painel.
 */
export const colors = {
  background: '#ffffff',
  foreground: '#18181b',
  card: '#ffffff',
  'card-foreground': '#18181b',
  primary: '#27272a',
  'primary-foreground': '#fafafa',
  secondary: '#f4f4f5',
  'secondary-foreground': '#27272a',
  muted: '#f4f4f5',
  'muted-foreground': '#52525b',
  accent: '#e4e4e7',
  'accent-foreground': '#18181b',
  success: '#15803d',
  'success-foreground': '#ffffff',
  warning: '#fbbf24',
  'warning-foreground': '#18181b',
  destructive: '#b91c1c',
  'destructive-foreground': '#ffffff',
  border: '#e4e4e7',
  input: '#d4d4d8',
  ring: '#71717a',
} as const;

/** Passo da escala de espaçamento, em px. */
export const spacingUnit = 4;

/** Espaçamentos em px. As chaves são as do Tailwind: `4` = 4 × 4 px. */
export const spacing = {
  0: 0,
  1: spacingUnit,
  2: 2 * spacingUnit,
  3: 3 * spacingUnit,
  4: 4 * spacingUnit,
  5: 5 * spacingUnit,
  6: 6 * spacingUnit,
  8: 8 * spacingUnit,
  10: 10 * spacingUnit,
  12: 12 * spacingUnit,
  16: 16 * spacingUnit,
} as const;

/** Raios de borda em px. */
export const radius = { sm: 4, md: 8, lg: 12, xl: 16, full: 9999 } as const;

/** Tamanhos de texto em px. A família da fonte depende da marca (D13). */
export const fontSize = {
  xs: { size: 12, lineHeight: 16 },
  sm: { size: 14, lineHeight: 20 },
  base: { size: 16, lineHeight: 24 },
  lg: { size: 18, lineHeight: 28 },
  xl: { size: 20, lineHeight: 28 },
  '2xl': { size: 24, lineHeight: 32 },
  '3xl': { size: 30, lineHeight: 36 },
} as const;

export const fontWeight = {
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;
