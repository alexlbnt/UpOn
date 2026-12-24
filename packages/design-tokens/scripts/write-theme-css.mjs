// Última etapa do build: grava dist/theme.css a partir dos tokens compilados.
import { writeFileSync } from 'node:fs';

import { renderThemeCss } from '../dist/theme-css.js';

writeFileSync(new URL('../dist/theme.css', import.meta.url), renderThemeCss());
