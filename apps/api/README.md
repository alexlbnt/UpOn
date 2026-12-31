# @upon/api

API do UPON em NestJS + Fastify. Um build, dois processos (ADR-002):

| Processo | Entrada | Papel | Dev | Produção |
|---|---|---|---|---|
| `api` | `src/main.ts` | HTTP | `pnpm --filter @upon/api dev` | `node dist/main.js` |
| `worker` | `src/worker.ts` | Consumidores BullMQ e cron, sem HTTP | `pnpm --filter @upon/api dev:worker` | `node dist/worker.js` |

Antes da primeira execução, crie a `JWT_PRIVATE_KEY` no `.env` (comandos no `.env.example`) e, com a infraestrutura no ar (`pnpm infra:up`): `pnpm --filter @upon/api prisma:migrate` e `pnpm --filter @upon/api db:seed`.

Em dev, as variáveis vêm do `.env` da raiz. Com a API no ar: <http://localhost:3000/v1/health/live> e <http://localhost:3000/docs>.

## Estrutura

```
src/
├── main.ts · app.module.ts        # processo HTTP
├── worker.ts · worker.module.ts   # processo worker
├── configure-app.ts               # prefixo /v1, Helmet, CORS, X-Request-Id, /docs (usado também nos e2e)
├── swagger.ts                     # documento OpenAPI (usado no /docs e no openapi.json)
├── openapi.ts                     # gera o documento sem servidor nem banco (`pnpm api:generate`)
├── common/                        # transversal ao HTTP: errors, filters, http, guards, decorators e auth
├── infra/                         # recursos técnicos sem regra de negócio: config, logger, prisma, redis, mailer, throttler
├── generated/                     # client do Prisma, fora do git (`prisma:generate`)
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
- **Contrato:** mudou rota, DTO ou schema, rode `pnpm api:generate` na raiz e versione o resultado. O nome do controller e do método vira o nome do hook (`HealthController.live` → `useHealthLive`), então renomeá-los quebra o app e o painel. Problem Details já é a resposta de erro padrão de toda rota.
- **Erros:** o filtro global responde `application/problem+json`. Validação vira 422 com `errors[]`. Erros 5xx nunca mostram a mensagem interna: o detalhe só vai para o log.
- **`X-Request-Id`:** aceita o recebido se tiver de 8 a 64 letras, números, `-` ou `_`; senão, gera um UUID. É o `req.id` dos logs.
- **Logs:** JSON (pino). `authorization`, `cookie`, `password`, `token`, `accessToken`, `refreshToken` e os hashes são ocultados até dois níveis de profundidade. Mesmo assim, não registre corpos inteiros.
- **Config:** variável nova entra em `src/infra/config/env.ts` e no `.env.example`. O processo não sobe se faltar alguma.
- **Erros de domínio:** lance `DomainError` com um `code` do contrato e dê a ele um status em `common/errors/to-problem-details.ts`.
- **Acesso:** toda rota exige token. Para abrir uma, use `@Public()` no método e inclua a rota na lista de `test/integration/routes.int.test.ts`, que varre as rotas registradas. Quem está logado vem de `@CurrentUser() user: AuthenticatedUser`; a área admin usa `@PlatformRoles(...)`. Papel de lojista é política de domínio, no caso de uso.
- **Rate limit:** `@UseGuards(ThrottlerGuard)` no controller (10 por minuto por IP em cada rota) e `@Throttle` para outro limite.
- **Depois da resposta:** `BackgroundTasks` roda tarefas que podem se perder se o processo cair. O que não pode vai para uma fila.
- **Readiness:** dependência nova entra em `READINESS_CHECKS` (`modules/health/health.module.ts`).
- **Imports** relativos terminam em `.js` (ESM). Classe injetada pelo Nest é import normal, não `import type`.

## Banco de dados (Prisma 7)

Schema em `prisma/schema.prisma` e migrations em `prisma/migrations`. A API conecta com a `DATABASE_URL` (pooler) e o CLI com a `DIRECT_URL` (sem o modo transação, em `prisma.config.ts`).

| Script | O que faz |
|---|---|
| `prisma:generate` | Gera o client em `src/generated/prisma`. O Turborepo e o `dev` já rodam; à parte, só se você chamar `lint`, `typecheck`, `test` ou `build` direto com `--filter` num clone novo |
| `prisma:migrate` | `prisma migrate dev`: cria e aplica migrations no banco local |
| `prisma:deploy` | `prisma migrate deploy`: só aplica as pendentes (staging e produção) |
| `db:seed` | Grava os usuários fictícios. Pode rodar mais de uma vez |
| `db:reset` | **Apaga o banco local**, reaplica as migrations e roda o seed. Pede confirmação |

- **Migration nova:** `pnpm --filter @upon/api prisma:migrate --name <nome> --create-only`, revise o SQL e rode `prisma:migrate` para aplicar. `CHECK`, extensões e índices parciais são escritos à mão no arquivo, com um comentário.
- **`db:seed` e `db:reset`** só rodam com o banco em `localhost`.
- **Contas do seed:** `admin@example.com` (admin da plataforma), `ana@`, `bruno@` e `carla@example.com`. Senha de todas: `upon-dev-123`.
- **Ids:** o UUID v7 é gerado pelo client do Prisma, não pelo banco. SQL bruto precisa informar o id.
- **E-mail:** sempre em minúsculas (`CHECK` no banco). Normalize antes de gravar e de buscar.
- **Enums:** iguais aos de `@upon/contracts`; um teste acusa diferença.
- **`PrismaService`** (`src/infra/prisma`) é global e conecta no primeiro uso. Injete-o só na `infra/` dos módulos.
- **Imports:** o client gerado e os arquivos de `prisma/` importam com `.ts`, para o Node rodar o seed sem build; o `tsc` troca por `.js`. No resto de `src/`, continue com `.js`.

### TypedSQL (PostGIS)

Já habilitado (`previewFeatures = ["typedSql"]`), ainda sem consultas. Para a primeira:

1. Crie `prisma/sql/<nomeDaConsulta>.sql`, com parâmetros `$1`, `$2`…
2. Troque o `prisma:generate` para `prisma generate --sql`. Ele precisa de um banco no ar e migrado, porque lê os tipos dele, e falha se a pasta `prisma/sql` não existir.
3. Use no repositório de geolocalização: `prisma.$queryRawTyped(nomeDaConsulta(...))`, importando de `src/generated/prisma/sql.js`.

O CI e o build do Docker hoje geram o client sem banco. Quando houver a primeira consulta, será preciso dar um banco a eles ou versionar o código gerado.

## Autenticação (`modules/auth`)

| Rota (`POST /v1/auth/…`) | Resposta | Limite por IP |
|---|---|---|
| `register` | 202, igual se o e-mail já tiver conta (o dono recebe um aviso) | 10/h |
| `login` | 200 com access e refresh token | 10/min |
| `verify-email`, `reset-password` | 204, ou 400 `INVALID_TOKEN` | 10/min |
| `resend-verification`, `forgot-password` | sempre 200 | 5/h |
| `refresh` | 200 com um novo par de tokens | 60/min |
| `logout`, `logout-all` (exigem token) | 204 | — |

- **Sessão:** o access token vale 15 min e o refresh, 30 dias a partir do último uso. Cada refresh cria uma linha em `sessions` na mesma família; `sid` é o id da linha.
- **A cada requisição** o guard confere no banco a sessão, a situação da conta e o papel da plataforma. Logout e suspensão valem na hora.
- **Reuso:** um refresh já trocado ainda é aceito por 10 s (ADR-014). Depois disso, revoga a família inteira.
- **O que o cliente faz com o erro:** `TOKEN_EXPIRED` → renovar e repetir. `SESSION_REVOKED` ou `UNAUTHENTICATED` → login. `ACCOUNT_SUSPENDED` (403) → avisar.
- **Painel (`client: WEB`):** o refresh só trafega no cookie `__Host-upon_refresh`. `login` e `refresh` exigem `Origin` do `CORS_ORIGINS` e o cabeçalho `X-Upon-CSRF`; no `refresh`, o corpo é `{}`. O refresh de um canal não vale no outro.
- **Troca da chave do JWT:** [`docs/OPERACAO.md`](../../docs/OPERACAO.md).
- **Links dos e-mails:** abrem `/verificar-email`, `/redefinir-senha` e `/esqueci-a-senha` no painel (páginas da S1-04), com o token no fragmento (`#token=`), que não vai para logs de servidor.
- **Tokens:** verificação vale 24 h e redefinição, 1 h. Um por usuário e finalidade; o uso apaga a linha.
- **Bloqueio por conta:** a partir da 5ª falha, espera de 1 min que dobra até 1 h. Redefinir a senha libera.
- **E-mails por destinatário:** no máximo 3 por hora de cada tipo.
- **Testar em dev:** cadastre-se em <http://localhost:3000/docs>, abra o e-mail em <http://localhost:8025>, copie o valor depois de `#token=` e use em `verify-email`.

## Testes

`pnpm --filter @upon/api test` roda tudo e **exige o Docker**. Nenhum teste usa o banco ou o Redis da máquina.

| Projeto do Vitest | Arquivos | Dependências |
|---|---|---|
| `unit` | `src/**/*.test.ts` e `test/**/*.e2e.test.ts` (app em memória) | nenhuma |
| `integration` | `test/integration/**/*.int.test.ts` | Postgres e Redis descartáveis (Testcontainers) |

Só um deles: `pnpm --filter @upon/api exec vitest run --project unit`.

## Docker

A partir da raiz:

```bash
docker build -f infra/docker/Dockerfile -t upon-api .
docker run --rm -p 3000:3000 --env-file .env -e NODE_ENV=production -e APP_ENV=development \
  -e DATABASE_URL=postgresql://upon:upon@host.docker.internal:5433/upon \
  -e REDIS_URL=redis://host.docker.internal:6379 upon-api
docker run --rm upon-api node dist/worker.js
docker run --rm -e DIRECT_URL=postgresql://upon:upon@host.docker.internal:5433/upon upon-api \
  ./node_modules/.bin/prisma migrate deploy
```

A imagem leva o CLI do Prisma e as migrations, que o Railway roda antes de cada deploy. Staging e produção: [`docs/OPERACAO.md`](../../docs/OPERACAO.md).
