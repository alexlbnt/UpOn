# @upon/api

API do UPON em NestJS + Fastify. Um build, dois processos (ADR-002):

| Processo | Entrada | Papel | Dev | Produção |
|---|---|---|---|---|
| `api` | `src/main.ts` | HTTP | `pnpm --filter @upon/api dev` | `node dist/main.js` |
| `worker` | `src/worker.ts` | Consumidores BullMQ e cron, sem HTTP | `pnpm --filter @upon/api dev:worker` | `node dist/worker.js` |

Em dev, as variáveis vêm do `.env` da raiz. Com a API no ar: <http://localhost:3000/v1/health/live> e <http://localhost:3000/docs>.

## Estrutura

```
src/
├── main.ts · app.module.ts        # processo HTTP
├── worker.ts · worker.module.ts   # processo worker
├── configure-app.ts               # prefixo /v1, Helmet, CORS, X-Request-Id, /docs (usado também nos e2e)
├── swagger.ts                     # documento OpenAPI
├── common/                        # transversal ao HTTP: errors, filters, http; guards, interceptors e decorators
├── infra/                         # recursos técnicos sem regra de negócio: config, logger; depois Prisma, Redis…
└── modules/<módulo>/              # negócio
```

## Convenção de módulo

| Pasta | Contém | Pode depender de |
|---|---|---|
| `http/` (e `jobs/`) | Controllers, DTOs (`createZodDto` sobre schemas de `@upon/contracts`), processors | `application` |
| `application/` | Casos de uso: orquestra transação, repositórios e políticas | `domain` e portas |
| `domain/` | Regras puras: entidades, máquinas de estado, políticas, erros. **Sem Nest e sem Prisma**, testadas sem banco | nada |
| `infra/` | Repositórios Prisma, SQL, adaptadores de serviços externos | `domain`, Prisma, SDKs |

- Crie só as pastas que o módulo usa. `modules/health`, por exemplo, não tem regra de negócio e por isso não tem `domain/`.
- Um módulo nunca importa a `infra/` de outro (lint `upon/no-cross-module-infra`); use a camada `application/` dele.

## Padrões

- **Entrada e saída:** o `ZodValidationPipe` é global; receba um DTO `createZodDto(schema)`. Na saída, `@ZodResponse` valida a resposta e gera o OpenAPI. Os schemas ficam em `@upon/contracts`.
- **Erros:** o filtro global responde `application/problem+json`. Validação vira 422 com `errors[]`. Erros 5xx nunca mostram a mensagem interna: o detalhe só vai para o log.
- **`X-Request-Id`:** aceita o recebido se tiver de 8 a 64 letras, números, `-` ou `_`; senão, gera um UUID. É o `req.id` dos logs.
- **Logs:** JSON (pino). `authorization`, `cookie`, `password`, `accessToken` e `refreshToken` são ocultados até dois níveis de profundidade. Mesmo assim, não registre corpos inteiros.
- **Config:** variável nova entra em `src/infra/config/env.ts` e no `.env.example`. O processo não sobe se faltar alguma.
- **Readiness:** dependência nova entra em `READINESS_CHECKS` (`modules/health/health.module.ts`).
- **Imports** relativos terminam em `.js` (ESM). Classe injetada pelo Nest é import normal, não `import type`.

## Testes

`pnpm --filter @upon/api test`: unidade em `src/**/*.test.ts` e e2e em `test/**/*.e2e.test.ts`, com o app em memória.

## Docker

A partir da raiz:

```bash
docker build -f infra/docker/Dockerfile -t upon-api .
docker run --rm -p 3000:3000 -e PORT=3000 -e CORS_ORIGINS=http://localhost:5173 upon-api
docker run --rm upon-api node dist/worker.js
```
