# CLAUDE.md — UPON

Guia para sessões do Claude Code neste repositório. Leia antes de mudar qualquer coisa.

## Produto e arquitetura (resumo)

UPON é uma plataforma de cupons de desconto locais: estabelecimentos publicam ofertas, consumidores resgatam cupons para uma carteira no app e os usam no caixa com um **QR rotativo (TOTP)**, validado online pelo funcionário no **modo lojista** do mesmo app.

- **App** Expo (React Native) para consumidor e lojista · **Painel** React + Vite (SPA) para estabelecimentos e admin da plataforma · **API** NestJS (Fastify) como monólito modular, com processos `api` e `worker` na mesma imagem Docker.
- **Dados:** PostgreSQL + PostGIS (Supabase, só como Postgres) via Prisma · **Redis + BullMQ** para filas, cache, rate limit e idempotência · **Cloudflare** (DNS, WAF, CDN, Pages, R2).

Fonte da verdade: [`docs/PLANEJAMENTO_UPON.md`](docs/PLANEJAMENTO_UPON.md) (requisitos, arquitetura, plano) e [`docs/adr/`](docs/adr/) (decisões). A tabela "Decisões já tomadas" do planejamento **não** é reaberta sem motivo novo; se algo do plano estiver errado ou impossível, **pare e pergunte** antes de desviar.

## Repositório

- Remoto: **github.com/alexlbnt/UpOn** (**público**), branch principal `main`. Por ser público, nunca versionar segredo, nem em commit intermediário.
- O repositório antigo (`alexlbnt/App_Upon`) **não** é base de código (será arquivado); só consulta pontual se o Alexandre pedir.

## Estrutura do monorepo

pnpm workspaces + Turborepo (ADR-001).

| Caminho | Papel |
|---|---|
| `apps/api` | NestJS + Fastify. Entradas `main.ts` (HTTP) e `worker.ts` (BullMQ + cron). Módulos em `src/modules/<módulo>/{http,application,domain,infra}` |
| `apps/mobile` | Expo Router. Grupos `(public)`, `(auth)`, `(consumer)`, `(merchant)`; código em `src/features/*` |
| `apps/admin` | Painel React + Vite, TanStack Router/Query, shadcn/ui |
| `packages/contracts` | **Única fonte** de schemas Zod, enums, tipos e códigos de erro |
| `packages/api-client` | Cliente + hooks TanStack Query **gerados** pelo Orval a partir do `openapi.json` (não editar à mão) |
| `packages/domain-rules` | Funções puras compartilhadas (TOTP, cálculo de status, formatação de desconto) |
| `packages/design-tokens` | Cores, espaçamentos e tipografia (Tailwind no painel, NativeWind no app) |
| `packages/config` | tsconfig, ESLint, Prettier e Vitest base |
| `infra/docker` | Dockerfile da API e `docker-compose.yml` de dev (PostGIS, Redis, RustFS, Mailpit) |
| `.railway/` | Serviços do Railway como código. Aplicado à mão: tirar um recurso do arquivo o apaga |
| `docs/` | Planejamento, operação ([`OPERACAO.md`](docs/OPERACAO.md)), ADRs e `api/openapi.json` (artefato versionado) |

## Regras de arquitetura inegociáveis

1. **Regra de negócio só em `domain/` do backend** (`apps/api/src/modules/*/domain`): entidades, máquinas de estado, políticas e erros de domínio, **sem** Nest e **sem** Prisma, testadas sem banco.
2. **Contratos só em `packages/contracts`.** Nenhum schema, enum ou código de erro duplicado em app, painel ou API.
3. **Nada de regra de negócio no front** (app e painel). O front valida formulário com os schemas do contrato e esconde botões; quem decide é a API.
4. **Autorização sempre na API**, em toda rota: guard JWT global (`@Public()` nas abertas), guard de papel da plataforma e políticas de domínio consultando o banco (papéis de lojista nunca vêm do token).
5. **Dinheiro em centavos inteiros** (`*Cents`); formatação só na exibição.
6. **Datas em UTC** (`timestamptz`, ISO 8601); `America/Sao_Paulo` só na exibição.
7. **Supabase só como Postgres**: nada de Supabase Auth, Storage, RLS, Realtime ou Edge Functions; só SQL/PostGIS padrão.
8. Ids UUID v7; distância nunca gravada; invariantes críticas com `UNIQUE`/`CHECK` no banco (ADR-012).
9. Segredos só em variáveis de ambiente; `.env*` nunca versionado (só `.env.example`); tokens e senhas nunca em log.
10. Dependências do app sempre com `expo install` (versões alinhadas ao SDK): em `apps/mobile`, `pnpm exec expo install <pacote>`. No Windows, `npx expo` falha com o pnpm.

## Comandos principais

> Disponíveis à medida que a Fase 0 é concluída. Requisitos: Node da versão em `.nvmrc`, pnpm (via Corepack) e Docker.

| Ação | Comando |
|---|---|
| Instalar | `corepack enable && pnpm install` (no Windows, `corepack enable` precisa de terminal como administrador) |
| Subir / parar a infraestrutura local | `pnpm infra:up` (exige `.env`: `cp .env.example .env`) · `pnpm infra:down` (mantém os dados) |
| Rodar tudo em dev (API, painel, app) | `pnpm dev` |
| Rodar só a API / o worker | `pnpm --filter @upon/api dev` · `pnpm --filter @upon/api dev:worker` |
| Rodar só o app (QR code do Expo Go) | `pnpm --filter @upon/mobile dev` (exige `pnpm build` uma vez; ver [`apps/mobile/README.md`](apps/mobile/README.md)) |
| Rodar só o painel (`http://localhost:5173`) | `pnpm --filter @upon/admin dev` (exige `pnpm build` uma vez; ver [`apps/admin/README.md`](apps/admin/README.md)) |
| Imagem Docker da API | `docker build -f infra/docker/Dockerfile -t upon-api .` (worker: comando `node dist/worker.js`) |
| Lint / tipos / testes / build | `pnpm lint` · `pnpm typecheck` · `pnpm test` (exige o Docker) · `pnpm build` |
| Ver os e-mails enviados em dev | `http://localhost:8025` (Mailpit, sobe com o `pnpm infra:up`) |
| Formatar / checar formatação | `pnpm format` · `pnpm format:check` (Markdown fica fora do Prettier) |
| Gerar `openapi.json` e o cliente da API | `pnpm api:generate` (sem banco nem `.env`; versionar o resultado) |
| Conferir se o contrato gerado está em dia | `pnpm api:check` |
| Nova migration (dev) | `pnpm --filter @upon/api prisma:migrate --name <nome>` (com `--create-only` para revisar o SQL antes) |
| Aplicar migrations (staging/prod) | `pnpm --filter @upon/api prisma:deploy` |
| Gerar o client do Prisma | `pnpm --filter @upon/api prisma:generate` (o Turborepo e o `dev` já rodam) |
| Seed fictício / recriar o banco local | `pnpm --filter @upon/api db:seed` · `pnpm --filter @upon/api db:reset` (apaga os dados) |
| Rodar o app num dev build (em vez do Expo Go) | `pnpm --filter @upon/mobile dev:client` |
| Gerar o APK de staging | em `apps/mobile`: `npx eas-cli@28.5.0 build --profile preview --platform android` |
| Ver / aplicar a infraestrutura do Railway | `npx @railway/cli@5.91.2 config plan --environment staging` · `… config apply …` (à mão, lendo o plano antes) |
| Checar versões do Expo e o expo-doctor | `pnpm --filter @upon/mobile run doctor` |

## Padrões de trabalho (planejamento §4.3)

- **Branches:** trunk-based; `main` sempre publicável; branches curtas `feat/…`, `fix/…`, `chore/…`, `docs/…`.
- **Commits:** Conventional Commits validados pelo commitlint, escopo = app ou pacote (`feat(api): …`, `fix(mobile): …`, `chore(repo): …`, `docs(adr): …`).
- **PRs:** pequenos (idealmente < 400 linhas), template com contexto, como testar, prints e checklist (testes, migrations, impacto no contrato); **squash merge**; CI verde obrigatório; revisão por outra pessoa ou revisão com IA + autorrevisão.
- **Migrations:** geradas pelo Prisma e revisadas; nunca editar migration aplicada; mudanças destrutivas em dois passos (expandir → migrar → contrair).
- **Versões:** SemVer com tags `vX.Y.Z`; CHANGELOG gerado dos commits.
- **Nunca** `git push --force` na `main`. Não criar contas nem recursos pagos (Supabase, Railway, Cloudflare, EAS) sem confirmação do Alexandre.

**Definição de pronto:** critérios de aceite atendidos · testes · lint e tipos ok · OpenAPI atualizado · deploy em staging · sem erro novo no Sentry.

## Status atual

- **Fase:** Sprint 1 — Autenticação (Fase 0 concluída em 28/12/2026).
- **Concluído:** documentação inicial (planejamento, ADRs 001–012, este arquivo, README); sessão 00 (dúvidas D1–D16 respondidas no planejamento §5; diário em [`docs/DIARIO_SESSOES.md`](docs/DIARIO_SESSOES.md)); F0-01 (base do monorepo: pnpm 12 + Turborepo, Node 26, TypeScript 6.0, `packages/config`, lefthook + commitlint); F0-02 (docker-compose de dev com Postgres 17 + PostGIS na porta 5433, Redis e RustFS no lugar do MinIO, ADR-013; `.env.example`); F0-03 (`packages/contracts`, `packages/domain-rules` e `packages/design-tokens`, com build por `tsc` em ESM); F0-04 (esqueleto da API: Nest 12 em ESM, `main.ts` e `worker.ts`, config por Zod, pino, Problem Details, health, `/docs` e `infra/docker/Dockerfile`; convenções em [`apps/api/README.md`](apps/api/README.md)); F0-05 (Prisma 7.10 com `PrismaService`, migration inicial com `users`, `sessions` e extensões, seed fictício, banco no `/health/ready`); F0-06 (`docs/api/openapi.json` e `packages/api-client` gerados e versionados, Orval 8, `api:generate` e `api:check`; uso em [`packages/api-client/README.md`](packages/api-client/README.md)); F0-07 (esqueleto do app: Expo SDK 58, Expo Router com os quatro grupos, NativeWind 4, Sentry, variantes por `APP_VARIANT` e tela inicial com a versão da API; [`apps/mobile/README.md`](apps/mobile/README.md)), aberto no Expo Go de um iPhone; F0-08 (esqueleto do painel: Vite 8, TanStack Router com rotas por arquivo, Tailwind 4 com os `design-tokens`, shadcn/ui sobre Radix, áreas `/estabelecimento` e `/admin` com guarda sobre sessão falsa e página inicial com a versão da API; [`apps/admin/README.md`](apps/admin/README.md)); F0-09 (CI no GitHub Actions com os checks `verify`, `gitleaks` e `pr-title`, template de PR, Dependabot só para GitHub Actions e proteção da `main`); F0-10 (staging no ar em Supabase, Railway, Cloudflare Pages e EAS, com deploy a cada merge na `main` com CI verde, preview do painel por PR e APK `preview` testado num Moto G10; [`docs/OPERACAO.md`](docs/OPERACAO.md)); S1-01 (API de auth: cadastro, login com access e refresh, verificação de e-mail e redefinição de senha; Redis, rate limit, Resend e Mailpit em dev; testes de integração com Testcontainers; [`apps/api/README.md`](apps/api/README.md)); S1-02 (sessões: refresh rotativo com detecção de reuso e tolerância de 10 s, ADR-014; `/auth/refresh`, `/logout`, `/logout-all` e `/me`; guards globais com `@Public()`, `@PlatformRoles()` e `@CurrentUser()`; refresh em cookie para o painel; troca de chave do JWT por `kid`).
- **Próximo:** S1-03.
- **Pendente fora do código:** arquivar `App_Upon`; informar a lista de categorias (D12, antes do S2) e a cidade do piloto (D4, antes do S4); marca e contas das lojas (D13, até o S6).
- **Fluxo atual:** **PR obrigatório**, sem push direto na `main`. Branch curta → PR com título em Conventional Commits (vira a mensagem do squash) → checks `verify`, `gitleaks` e `pr-title` verdes → squash merge pelo Alexandre.

### Proteção da `main` (ativa desde 2026-12-28)

- **Ruleset "Proteger main"** (*Settings → Rules → Rulesets*), sem bypass, nem para administradores: PR obrigatório com 0 aprovações (dev solo: ninguém aprova o próprio PR) e só squash; checks `verify`, `gitleaks` e `pr-title`, vindos do GitHub Actions; force push e exclusão da branch bloqueados.
- **Repositório:** só squash merge; a mensagem do commit é o título do PR, com o corpo vazio.
- Renomear um job dos workflows exige ajustar o ruleset, senão o PR fica esperando um check que não existe. Mudança nessas configurações, só com confirmação do Alexandre.
