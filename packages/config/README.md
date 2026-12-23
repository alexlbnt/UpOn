# @upon/config

Configurações compartilhadas do monorepo. Sem build: os arquivos são consumidos direto.

| Export | Uso |
|---|---|
| `@upon/config/tsconfig/base.json` | Base strict (pacotes puros, consumidos por bundler) |
| `@upon/config/tsconfig/node.json` | API, worker e scripts Node (`NodeNext`, `@types/node`) |
| `@upon/config/tsconfig/react.json` | Painel (React + Vite) |
| `@upon/config/tsconfig/react-native.json` | App Expo |
| `@upon/config/eslint` | Flat config (typescript-eslint com checagem de tipos + Prettier + regras do UPON) |
| `@upon/config/prettier` | Config do Prettier |
| `@upon/config/vitest` | Base do Vitest (use com `mergeConfig`) |

## Regras próprias

- `upon/no-cross-module-infra`: em `src/modules/<módulo>/…`, proíbe importar `modules/<outro>/infra`. Módulos conversam pela camada de aplicação.
