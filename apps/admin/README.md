# @upon/admin

Painel web dos estabelecimentos e da administração da plataforma (ADR-009): SPA em React + Vite, TanStack Router e Query, Tailwind 4 e shadcn/ui.

## Rodar

```bash
pnpm build                       # uma vez: compila os pacotes que o painel usa
pnpm --filter @upon/api dev      # terminal 1
pnpm --filter @upon/admin dev    # terminal 2: http://localhost:5173
```

A porta é fixa em 5173, a origem liberada no `CORS_ORIGINS` da API.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/routes/` | Só rotas, uma por arquivo. O que estiver em `_authenticated/` exige login |
| `src/features/` | Páginas, componentes e hooks por área |
| `src/shared/ui/` | Componentes base; os do shadcn/ui são gerados aqui |
| `src/shared/layouts/` | Layout público e layout das áreas internas (sidebar e topo) |
| `src/shared/lib/` | Ambiente, API e TanStack Query |
| `src/session/` | Guardas de rota e sessão. **Stub**: sempre visitante, até a S1 |

As guardas só decidem o que aparece. Quem autoriza é a API.

- **Rotas:** `src/routeTree.gen.ts` é gerado pelo `dev` e pelo `build` e fica versionado. Criou ou renomeou uma rota? Faça commit dele junto; não edite à mão.
- **Componentes do shadcn/ui** (base Radix): nesta pasta, `pnpm dlx shadcn@latest add <componente>` e depois `pnpm exec eslint --fix src/shared/ui`. As cores vêm do `@upon/design-tokens`; se o componente pedir uma que não existe (`popover`, por exemplo), acrescente lá.
- **`radix-ui`** fica em `~1.9.1` porque as versões 1.10 tinham menos de dois dias na criação do painel.

## Ambientes

Variáveis em `.env` nesta pasta (modelo em `.env.example`); o `.env` da raiz não é lido. Elas entram no JavaScript no momento do build e são públicas.

| Variável | Uso |
|---|---|
| `VITE_API_URL` | Origem da API. Vazia, usa `http://localhost:3000`. No Cloudflare Pages é obrigatória, e o build falha sem ela |

## Cloudflare Pages

O CD publica por upload direto, e cada PR que muda o painel ganha um preview; o Cloudflare não compila nada ([`docs/OPERACAO.md`](../../docs/OPERACAO.md)). O `pnpm build` gera o estático em `dist/`. O Pages devolve o `index.html` para qualquer rota desconhecida **enquanto não houver um `404.html` na raiz** do `dist`: não crie esse arquivo. Por isso não é preciso `_redirects`. A origem do painel em cada ambiente tem que estar no `CORS_ORIGINS` da API.
