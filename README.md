# UpOn

Plataforma de cupons de desconto locais. Estabelecimentos publicam ofertas; consumidores resgatam cupons para a carteira no app e os usam no caixa com um QR rotativo, validado pelo funcionário no modo lojista do mesmo app.

> Em desenvolvimento — Fase 0 (fundação) concluída; a seguir, autenticação (S1).

## Stack

- **App:** Expo (React Native) + Expo Router, NativeWind, TanStack Query
- **Painel:** React + Vite, TanStack Router/Query, shadcn/ui
- **API:** NestJS + Fastify, Prisma, Zod (contratos compartilhados), BullMQ
- **Dados e infraestrutura:** PostgreSQL + PostGIS, Redis, Cloudflare (Pages, R2), Docker
- **Monorepo:** pnpm workspaces + Turborepo

## Como rodar

> Estes passos valem **a partir da conclusão da Fase 0**. A base do monorepo já existe (`pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` funcionam); a infraestrutura local (`pnpm infra:up`) e os esqueletos da API (`pnpm --filter @upon/api dev`), do app ([`apps/mobile/README.md`](apps/mobile/README.md)) e do painel ([`apps/admin/README.md`](apps/admin/README.md)) também.

Requisitos: Node (versão em `.nvmrc`), pnpm via Corepack e Docker.

```bash
corepack enable   # no Windows, em terminal como administrador
pnpm install
cp .env.example .env
pnpm infra:up     # Postgres, Redis, storage e Mailpit; termina quando tudo está saudável
pnpm --filter @upon/api prisma:migrate   # cria as tabelas
pnpm --filter @upon/api db:seed          # usuários fictícios
pnpm dev
```

### Infraestrutura local

| Serviço | Endereço padrão | Acesso (só dev) |
|---|---|---|
| PostgreSQL 17 + PostGIS | `localhost:5433` | banco, usuário e senha `upon` |
| Redis | `localhost:6379` | sem senha |
| Storage S3 (RustFS, simula o R2) | `localhost:9000` · console em `localhost:9001` | `upon-dev` / `upon-dev-secret`, bucket `upon-media` |

- `pnpm infra:down` para tudo e **mantém** os dados. Para apagá-los: `docker compose -f infra/docker/docker-compose.yml down -v`.
- Portas e credenciais são configuráveis no `.env`. No comando direto do Docker, passe `--env-file .env`; sem isso, valem os padrões.
- As extensões (`postgis`, `unaccent`, `pg_trgm`) são criadas só na primeira subida, com o volume vazio.

## Documentação

- [Planejamento](docs/PLANEJAMENTO_UPON.md) — requisitos, arquitetura e plano de implementação
- [Operação](docs/OPERACAO.md) — ambientes, deploy, variáveis e custos
- [ADRs](docs/adr/) — decisões de arquitetura
- [CLAUDE.md](CLAUDE.md) — regras do repositório e status atual
