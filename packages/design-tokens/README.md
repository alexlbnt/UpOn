# @upon/design-tokens

Cores, espaçamentos, raios e tipografia. **A paleta é provisória** e só tem tema claro; a marca ainda será definida (D13). Os valores ficam em `src/tokens.ts`, e as duas saídas para Tailwind são geradas deles.

**Painel (Tailwind 4)**, no CSS principal:

```css
@import 'tailwindcss';
@import '@upon/design-tokens/theme.css';
```

**App (NativeWind 4, com Tailwind 3)**, no `tailwind.config.js`:

```js
import tokens from '@upon/design-tokens/tailwind-preset';
import nativewind from 'nativewind/preset';

export default { content: ['./src/**/*.{ts,tsx}'], presets: [nativewind, tokens] };
```

**Valores em TS:** `import { colors } from '@upon/design-tokens'`.
