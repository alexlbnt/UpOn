# UPON — Roteiro de sessões do Claude Code

Prompts para construir o UPON do zero, **uma etapa por sessão**, sem misturar contextos.
Base: [`PLANEJAMENTO_UPON.md`](PLANEJAMENTO_UPON.md) (§4.2 fases e sprints) e [`adr/`](adr/).

## Como usar

1. **Uma sessão = uma conversa nova** do Claude Code (abra uma nova ou use `/clear`). Nunca emende duas sessões na mesma conversa.
2. Cole o prompt da sessão **exatamente como está** (bloco de código). Todos começam pedindo o protocolo abaixo; por isso este arquivo precisa estar commitado na `main`.
3. Siga a ordem. Uma sessão só começa quando a anterior foi encerrada (diário e status atualizados).
4. Se uma sessão ficar grande demais, peça ao Claude para **parar num ponto estável**, registrar no diário o que falta e continuar numa sessão nova com o prompt: `Continue a sessão <ID> a partir da última entrada do docs/DIARIO_SESSOES.md. Siga o protocolo de docs/PROMPTS_SESSOES.md.`
5. Antes das sessões marcadas com **⚠ Decisões**, responda às dúvidas indicadas (sessão 00 ou na hora).

## Protocolo de sessão

> Todo prompt manda seguir esta seção. Ela vale para toda sessão.

**Início**
1. Leia o `CLAUDE.md`, as **3 últimas entradas** de `docs/DIARIO_SESSOES.md` (crie o arquivo se não existir) e **só** as seções do planejamento e os ADRs indicados no prompt. Não leia o planejamento inteiro sem necessidade.
2. Rode `git status` e `git log -5`. Confira se o estado bate com o diário; se não bater, pare e me avise.
3. Fluxo de git: enquanto o CI não existir, commits direto na `main` (permitido pelo CLAUDE.md). Depois que o CI estiver ativo (sessão F0-09), crie uma branch curta (`feat/…`, `fix/…`, `chore/…`) e abra um PR no fim.
4. Apresente um **plano curto**: arquivos que vai criar ou alterar, passos, riscos e dúvidas. **Espere meu ok** antes de implementar.

**Durante**
5. Faça **só o escopo da sessão**. O que aparecer fora dele vira item de "Pendências" no diário, não código.
6. Se algo do planejamento ou dos ADRs estiver errado, ambíguo ou impossível, **pare e pergunte**. Não reabra decisões já tomadas.
7. Respeite as regras inegociáveis do `CLAUDE.md`: regra de negócio só em `domain/`, contratos só em `packages/contracts`, autorização na API, centavos, UTC, UUID v7, segredos fora do código.
8. Regra de domínio se escreve com **teste antes** (TDD). Fluxos críticos (auth, resgate, validação) têm teste de integração com Postgres e Redis reais (Testcontainers).
9. Versões de bibliotecas: use a versão estável atual, conferindo a documentação oficial em vez da memória. Dependências do app sempre com `npx expo install`.
10. Commits pequenos, em Conventional Commits, com o escopo do app ou pacote (`feat(api): …`).

**Encerramento**
11. Rode `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` (os que já existirem), mais `pnpm api:generate` se o contrato mudou. Mostre o resultado real; não declare pronto com algo vermelho.
12. Confira os critérios "Pronto quando" do prompt, um por um.
13. Atualize a seção **"Status atual"** do `CLAUDE.md` (fase, concluído, próximo) e a tabela de comandos, se surgiu comando novo.
14. Acrescente uma entrada no `docs/DIARIO_SESSOES.md` neste formato:
    ```
    ## <AAAA-MM-DD> · <ID da sessão> — <título>
    - Feito: …
    - Decisões tomadas (e por quê): …
    - Pendências / dívidas: …
    - Como testar: …
    - Próxima sessão: <ID>
    ```
15. Faça o commit (ou abra o PR) e termine com um resumo curto para mim.

**Nunca:** `git push --force` na `main`; criar contas ou recursos pagos sem minha confirmação; versionar `.env`; registrar tokens ou senhas em log.

---

## Índice

| Etapa | Sessões |
|---|---|
| Preparação | 00 |
| Fase 0 — Fundação | F0-01 a F0-10 |
| Sprint 1 — Autenticação | S1-01 a S1-04 |
| Sprint 2 — Empresas, unidades e equipe | S2-01 a S2-05 |
| Sprint 3 — Ofertas | S3-01 a S3-03 |
| Sprint 4 — Descoberta e favoritos | S4-01 e S4-02 |
| Sprint 5 — Resgate, carteira e validação | S5-01 a S5-05 |
| Sprint 6 — Endurecimento e piloto | S6-01 a S6-03 |

---

## Preparação

### 00 — Decisões de produto e acertos na documentação

```text
Sessão 00 — Decisões de produto e acertos na documentação. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §5 (Dúvidas D1–D16) e §4.3.
Objetivo: registrar minhas respostas às dúvidas e corrigir inconsistências da documentação. Nenhum código.
Faça:
1. Me entreviste sobre D1–D16, uma ou duas por vez, com a sugestão do plano como padrão. Priorize as que vencem antes: D13, D15, D16 (Fase 0) e D5, D8, D9 (Sprint 1). As outras podem ficar "em aberto, decidir antes de <sprint>".
2. Registre as respostas numa coluna "Resposta" na tabela da §5 (com data). Se alguma resposta mudar uma decisão já tomada, crie um ADR novo em vez de editar o antigo.
3. Acertos: (a) o planejamento cita ANALISE_UPON.md, que não está no repositório; pergunte se adiciono o arquivo ou marco a referência como externa; (b) alinhe o §4.3 com a realidade (remoto alexlbnt/UpOn; push direto só até o CI existir); (c) deixe claro no README que o "Como rodar" vale a partir da Fase 0.
Pronto quando: §5 com respostas ou prazo para cada dúvida; inconsistências resolvidas; diário criado com a primeira entrada.
```

---

## Fase 0 — Fundação

### F0-01 — Base do monorepo

```text
Sessão F0-01 — Base do monorepo. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §2.2, §3.6 e §4.3; ADR-001.
Objetivo: esqueleto do monorepo pnpm + Turborepo, ainda sem apps.
Escopo:
- package.json raiz (privado, packageManager com a versão do pnpm via Corepack, scripts dev/lint/typecheck/test/build/format), pnpm-workspace.yaml (apps/*, packages/*), turbo.json com tarefas e cache.
- .nvmrc (Node LTS atual), .editorconfig, .gitattributes (LF), .vscode/extensions.json.
- packages/config: tsconfig base (strict, mais variantes node, react e react-native), ESLint flat config com typescript-eslint (inclua uma regra que proíba importar a camada de infra de outro módulo, para vigorar depois), Prettier, Vitest base.
- lefthook (lint e format nos arquivos alterados; commitlint no commit-msg) e commitlint com escopos: api, mobile, admin, contracts, api-client, domain-rules, design-tokens, config, infra, repo, docs, adr.
- Um pacote mínimo de exemplo NÃO deve ser criado; os pacotes reais vêm nas próximas sessões.
Fora do escopo: docker, apps, CI.
Pronto quando: `corepack enable && pnpm install` funciona do zero; `pnpm lint`, `pnpm typecheck` e `pnpm build` rodam sem erro (mesmo sem pacotes); um commit com mensagem fora do padrão é recusado pelo hook.
```

### F0-02 — Infraestrutura local (docker-compose)

```text
Sessão F0-02 — docker-compose de dev. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §3.4 e §3.5; ADR-003, ADR-010 e ADR-011.
Objetivo: infraestrutura local com um comando.
Escopo:
- infra/docker/docker-compose.yml com: postgis/postgis (Postgres na versão do Supabase), redis e minio (mais um serviço de init que cria o bucket). Healthchecks, volumes nomeados e portas configuráveis.
- Extensões habilitadas na inicialização: postgis, unaccent, pg_trgm (via script de init).
- .env.example na raiz com TODAS as variáveis previstas até agora, comentadas (DATABASE_URL, DIRECT_URL, REDIS_URL, S3_*, JWT_*, etc.) e valores de dev, sem segredos reais.
- Scripts raiz `infra:up` e `infra:down`.
Fora do escopo: Dockerfile da API (vem na F0-04).
Pronto quando: `docker compose -f infra/docker/docker-compose.yml up -d` sobe tudo saudável; consigo conectar no Postgres e ver as extensões; o bucket existe no MinIO; README e CLAUDE.md atualizados.
```

### F0-03 — Pacotes compartilhados: contracts, domain-rules e design-tokens

```text
Sessão F0-03 — Pacotes compartilhados. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §2.2, §2.3 (erros de domínio) e §2.8; ADR-005 e ADR-012; regras 2, 5 e 6 do CLAUDE.md.
Objetivo: criar packages/contracts, packages/domain-rules e packages/design-tokens com o mínimo útil.
Escopo:
- contracts: Zod; estrutura por domínio (common, auth, health…); schema RFC 9457 Problem Details ({type,title,status,detail,code,errors[]}); catálogo de códigos de erro estáveis (enum/const) com os previstos no plano (TOKEN_EXPIRED, SESSION_REVOKED, VALIDATION_FAILED, UPGRADE_REQUIRED…); paginação por cursor ({data,nextCursor}); primitivas (uuid, ISO datetime UTC, *Cents como inteiro ≥ 0); schema da resposta de /health; enums de status do modelo de dados (§2.5) espelhados aqui. Compatível com OpenAPI 3.1.
- domain-rules: pacote de funções puras com Vitest; por enquanto só utilitários de exibição de dinheiro (centavos → "R$ 12,34") e data (UTC → America/Sao_Paulo), com testes. Sem TOTP ainda (vem na S5-01).
- design-tokens: cores, espaçamentos, raios e tipografia em TS, exportados de forma consumível pelo Tailwind (painel) e pelo NativeWind (app). Paleta provisória e neutra; marque como provisória.
- Build de cada pacote (tsup ou tsc) e exports corretos para Node, Vite e Metro.
Pronto quando: os três pacotes buildam, têm testes verdes e são importáveis por outro workspace; nenhuma regra de negócio entrou em domain-rules além de formatação.
```

### F0-04 — Esqueleto da API

```text
Sessão F0-04 — Esqueleto da API NestJS. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §2.3, §2.8, §3.3 e RNF10, RNF11 e RNF16; ADR-002 e ADR-005.
Objetivo: apps/api subindo com HTTP e worker, sem banco ainda.
Escopo:
- NestJS + @nestjs/platform-fastify; duas entradas: src/main.ts (HTTP) e src/worker.ts (contexto Nest sem HTTP, pronto para BullMQ e cron).
- Estrutura: src/common (filtros, guards, interceptors, decorators), src/infra (config, logger), src/modules. Documente num README do app a convenção de módulo http/application/domain/infra.
- Config com @nestjs/config validada por Zod (falha ao subir se faltar variável).
- nestjs-pino com logs JSON, X-Request-Id gerado/propagado e devolvido na resposta, redaction de authorization, cookie e password.
- Filtro global que converte tudo em Problem Details, usando os códigos de packages/contracts; erros de validação Zod → 422 com errors[].
- nestjs-zod como pipe global; Swagger em /docs só fora de produção; prefixo /v1.
- GET /health/live e GET /health/ready (ready vai checar Postgres e Redis quando existirem; por enquanto, a estrutura). Resposta com a versão da API.
- Helmet, CORS por variável de ambiente e enableShutdownHooks.
- infra/docker/Dockerfile multi-stage único (pnpm deploy ou turbo prune), rodando como usuário não root; o mesmo build serve para api e worker (comando diferente).
- Testes: e2e do /health com o app Nest em memória.
Fora do escopo: Prisma (F0-05), Redis/BullMQ reais (entram quando houver job), auth.
Pronto quando: `pnpm --filter @upon/api dev` sobe; /v1/health/live responde com X-Request-Id; /docs abre; uma rota inexistente devolve Problem Details; a imagem Docker builda e roda api e worker.
```

### F0-05 — Prisma, primeira migration e seed

```text
Sessão F0-05 — Prisma. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §2.5 (USER e SESSION) e §2.6; ADR-003, ADR-004 e ADR-012.
Objetivo: Prisma configurado, com a primeira migration (User e Session) e um seed fictício.
Escopo:
- Prisma em apps/api (schema, migrations, client num PrismaService em src/infra/prisma); DATABASE_URL (pooler) e DIRECT_URL (migrations).
- Models User e Session conforme §2.5: ids UUID v7, timestamptz, enums (platformRole, status, client), UNIQUE(email), UNIQUE(refreshTokenHash), índices por userId e familyId. Nomes de tabela e coluna em snake_case via @@map/@map.
- Deixe o TypedSQL (previewFeatures) habilitado e documentado, para PostGIS depois, sem consultas ainda.
- /health/ready passa a checar o banco.
- Seed fictício (db:seed): um admin da plataforma e alguns consumidores, sem dados reais e com senha placeholder documentada (o hash Argon2id real vem na S1-01; se precisar, deixe o seed preparado).
- Scripts no package.json da API: prisma:migrate, prisma:deploy, db:seed, db:reset.
Pronto quando: `prisma migrate dev` cria as tabelas no Postgres local; a migration foi revisada (mostre-me o SQL); o seed roda; /health/ready reflete o banco fora do ar.
```

### F0-06 — OpenAPI e cliente gerado

```text
Sessão F0-06 — openapi.json e packages/api-client. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §2.2 (fluxo de contrato) e §2.8; ADR-005.
Objetivo: o fluxo contracts → API → openapi.json → Orval → api-client funcionando de ponta a ponta.
Escopo:
- Script que gera docs/api/openapi.json a partir da aplicação Nest sem subir servidor nem depender do banco; saída determinística (ordem estável) para dar diff limpo.
- packages/api-client gerado pelo Orval (cliente + hooks TanStack Query), com um mutator HTTP próprio, preparado para: baseURL por ambiente, Bearer token injetável, X-App-Version, X-Request-Id e parsing de Problem Details em um erro tipado. O mutator é escrito à mão; o código gerado não é editado.
- Script raiz `pnpm api:generate` (gera o openapi e roda o Orval) e `pnpm api:check` (falha se o openapi versionado estiver desatualizado), para o CI.
- Marque os arquivos gerados (cabeçalho e exclusões de lint).
Pronto quando: alterar um schema em contracts e rodar api:generate atualiza o openapi.json e os hooks; api:check acusa a divergência quando não regenerado; o hook do /health é tipado.
```

### F0-07 — Esqueleto do app mobile

```text
Sessão F0-07 — Esqueleto do app Expo. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §2.4, §3.1 e riscos R9 e R12; ADR-001 e ADR-007; regra 10 do CLAUDE.md.
Objetivo: apps/mobile rodando no monorepo, consumindo /health.
Escopo:
- Expo (SDK estável atual) + Expo Router + TypeScript, criado de forma compatível com pnpm e monorepo (configuração do Metro e dos workspaces conforme a documentação atual do Expo). Valide cedo o risco R9.
- Grupos de rota vazios: (public), (auth), (consumer)/(tabs), (merchant), com _layout raiz e providers; Stack.Protected só esboçado (sessão falsa), sem auth real.
- src/features, src/shared/ui (2 ou 3 componentes base), src/shared/lib e src/session (stubs).
- NativeWind consumindo packages/design-tokens; TanStack Query com o api-client; app.config.ts por ambiente (EXPO_PUBLIC_API_URL, nome e bundle id por variante); Sentry (DSN por env, desligado em dev).
- Uma tela inicial que mostra a versão do app e a da API (via hook gerado do /health).
- Testes com jest-expo e Testing Library (um teste da tela).
- Rode `expo install --check` e `expo-doctor` e registre o resultado.
Fora do escopo: EAS Build em aparelho físico (fica na F0-10, que depende das contas).
Pronto quando: o app abre no Expo Go ou num dev build e mostra a versão da API local; lint, tipos e testes verdes; expo-doctor sem erros.
```

### F0-08 — Esqueleto do painel

```text
Sessão F0-08 — Esqueleto do painel. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §3.2; ADR-009.
Objetivo: apps/admin (React + Vite SPA) rodando, consumindo /health.
Escopo:
- Vite + React + TypeScript; TanStack Router (rotas por arquivo, tipadas); TanStack Query com o api-client; Tailwind com packages/design-tokens; shadcn/ui inicializado (alguns componentes base).
- Layouts: público (login, placeholder) e autenticado (sidebar e topo, placeholder), com guarda de rota esboçada sem auth real; áreas /estabelecimento e /admin separadas.
- Página inicial com a versão da API.
- Vitest + Testing Library (um teste). Variáveis VITE_* por ambiente; build estático pronto para o Cloudflare Pages (fallback de SPA).
Pronto quando: `pnpm --filter @upon/admin dev` mostra a versão da API local; o build gera o estático; lint, tipos e testes verdes.
```

### F0-09 — CI no GitHub Actions

```text
Sessão F0-09 — CI. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §3.5, §3.6 e §4.3, RNF05 e RNF20; ADR-005.
Objetivo: CI bloqueante; a partir daqui, o trabalho passa a ser por PR.
Escopo:
- .github/workflows/ci.yml em ubuntu: pnpm com cache, Turborepo com cache, e as etapas lint → typecheck → test → build → api:check, mais gitleaks. Postgres e Redis disponíveis para testes de integração (Testcontainers ou services).
- Validação do título do PR em Conventional Commits (por causa do squash merge).
- .github/pull_request_template.md (contexto, como testar, prints, checklist: testes, migrations, impacto no contrato).
- Dependabot ou Renovate só para GitHub Actions (atualizar o Expo é manual, R12).
- Atualize o CLAUDE.md: "Fluxo atual" passa a ser PR obrigatório, e liste o que o Alexandre deve configurar na proteção da main (checks obrigatórios, squash only, sem push direto). Não altere configurações do GitHub sem me perguntar.
Pronto quando: um PR de exemplo roda o CI verde; um segredo falso plantado num branch de teste é barrado pelo gitleaks (e depois removido).
```

### F0-10 — Staging e CD ⚠ Decisões D13 e D16; depende de contas

```text
Sessão F0-10 — Staging e CD. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §3.5, §4.2 (Fase 0, "Pronto quando") e riscos R9 e R10; ADR-002, ADR-003, ADR-009 e ADR-011.
Objetivo: deploy automático em staging. NÃO crie contas nem recursos pagos: prepare tudo em código e me dê um checklist do que eu faço nos painéis.
Escopo:
- Config de deploy da API e do worker no Railway (mesma imagem, dois serviços, healthcheck /v1/health/ready, `prisma migrate deploy` como etapa de release); Redis do Railway.
- Supabase: documente DATABASE_URL (Supavisor em modo transação, com os parâmetros de pooler que o Prisma exige) e DIRECT_URL; habilitar PostGIS, unaccent e pg_trgm.
- Cloudflare Pages para o painel (build, variáveis, preview por PR) e bucket R2 de staging.
- eas.json com perfis development, preview e production; canais do EAS Update.
- Workflow de CD: merge na main → staging (API, worker, painel, EAS Update preview); tag vX.Y.Z → produção com aprovação manual (só deixe preparado).
- docs/OPERACAO.md: ambientes, variáveis por serviço (sem valores), passo a passo de setup, limites e alertas de gasto.
Pronto quando (depois de eu criar as contas): GET /v1/health/ready responde em staging; o painel de staging abre; um build EAS preview roda num aparelho físico e mostra a versão da API de staging. Fase 0 marcada como concluída no CLAUDE.md.
```

---

## Sprint 1 — Autenticação ⚠ Decisões D5, D8 e D9

### S1-01 — Cadastro, login, verificação de e-mail e senha

```text
Sessão S1-01 — Auth: cadastro, login, verificação e recuperação. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §1.2 (RF01–RF06 e RF13), RNF01, RNF04, §2.6 e US02; ADR-006.
Objetivo: endpoints de auth sem a parte de sessão/refresh (que é a S1-02); aqui o login pode emitir só o par de tokens básico, desde que a S1-02 complete a rotação.
Escopo:
- Schemas em contracts (register, login, verify-email, forgot-password, reset-password) com a política de senha (mínimo de 8 caracteres).
- Módulo auth (e users, se fizer sentido) nas camadas http/application/domain/infra. Argon2id. Consentimentos (CONSENT) com versão e data no cadastro.
- Tokens de verificação e reset: aleatórios, só o hash guardado, expiração e uso único (tabelas novas via migration).
- Mailer com porta e adaptador: Resend em staging e prod, e em dev um adaptador que loga um link sem dados sensíveis (ou um Mailpit no compose). Templates simples (React Email).
- Erro genérico para credencial inválida; forgot-password sempre devolve 200 (sem enumeração de e-mails).
- Rate limit (@nestjs/throttler com storage Redis) em login, cadastro e forgot; bloqueio progressivo por conta após falhas.
- Testes de unidade (domínio) e de integração (Testcontainers).
Pronto quando: consigo me cadastrar, verificar o e-mail, entrar e redefinir a senha via Swagger; nenhuma senha ou token aparece em log (teste que confere isso); openapi e api-client regenerados.
```

### S1-02 — Sessões, refresh rotativo e guards

```text
Sessão S1-02 — Sessões e autorização. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §2.6 (tabela, diagrama de sequência e autorização), RF04, RF05 e RNF02; ADR-006; diário da S1-01.
Objetivo: sessões completas e guards globais.
Escopo:
- Access JWT ES256 de 15 min (sub, sid, platformRole, kid); chaves por env, com suporte a mais de uma kid para rotação.
- Refresh opaco de 256 bits, só o hash SHA-256 no banco, 30 dias, rotação a cada uso; reuso → revoga a família inteira (SESSION_REVOKED). Corrida de dois refresh simultâneos: defina o comportamento e teste.
- POST /v1/auth/refresh, /logout e /logout-all. Mobile: refresh no corpo. Web: cookie __Host- httpOnly, Secure, SameSite=Strict, com checagem de Origin e de um cabeçalho próprio contra CSRF (o fluxo web completo é ligado na S1-04, mas a API já suporta).
- JwtAuthGuard global + @Public(); PlatformRoleGuard; decorator @CurrentUser. GET /v1/me (vínculos de lojista vêm do banco e ficam vazios por enquanto).
- 401 TOKEN_EXPIRED vs SESSION_REVOKED distintos.
- Testes de integração obrigatórios: rotação, reuso, expiração, logout-all, token de usuário suspenso.
Pronto quando: os testes acima passam; todas as rotas, exceto as @Public, exigem token (teste que varre as rotas registradas); openapi e api-client regenerados.
```

### S1-03 — Auth no app

```text
Sessão S1-03 — Auth no app mobile. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §2.4 (Navegação e sessão; tabela de estado), RNF03 e US01–US02; ADR-006 e ADR-007.
Objetivo: login real no app.
Escopo:
- src/session: tokenStore no SecureStore, sessionStore (Zustand), refresh single-flight no mutator do api-client (repete a requisição; se o refresh falhar, logout local).
- Boot: splash → refresh → /me → libera as rotas; sem rede, usa o último /me em cache.
- Telas (auth): login, cadastro (com aceite de termos), esqueci a senha, aviso de "verifique seu e-mail". Formulários com react-hook-form + zodResolver usando os schemas de contracts.
- Stack.Protected real: (consumer) exige sessão; (merchant) exige sessão + vínculo (ainda sempre falso); visitante navega em (public) se D5 = sim. Ao tocar numa ação protegida, vai para o login e volta depois.
- Logout e "sair de todos". Mensagens de erro a partir do code do Problem Details (textos centralizados, prontos para i18n).
- Testes de componente e do single-flight (requisições paralelas → um refresh só).
Pronto quando: cadastro, login, fechar e reabrir o app (sessão mantida) e logout funcionam contra a API local; acessibilidade básica nos formulários (rótulos e alvos ≥ 44 pt).
```

### S1-04 — Auth no painel e exclusão de conta

```text
Sessão S1-04 — Auth no painel e exclusão de conta. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §2.6 (Painel), RF09, RN26 e US12; ADR-006 e ADR-009.
Objetivo: fechar o Sprint 1.
Escopo:
- Painel: login com o refresh em cookie (credentials include), access só em memória, renovação silenciosa ao carregar e no 401, logout; rotas protegidas no TanStack Router; área /admin exigindo platformRole. CORS e cookie testados com origens de dev.
- Páginas públicas que os links dos e-mails da S1-01 abrem: /verificar-email e /redefinir-senha (token lido do fragmento #token= e removido da barra de endereço) e /esqueci-a-senha. Funcionam também para quem só usa o app.
- Exclusão de conta: DELETE /v1/me (com confirmação por senha) → revoga sessões, apaga ou anonimiza os dados pessoais conforme RN26 (deixe ganchos para resgates e para o vínculo de dono único, que ainda não existem, e registre a pendência). Tela no perfil do app com confirmação.
- Testes de integração da exclusão.
Pronto quando: US02 e US12 atendidas; testes cobrem rotação, reuso e expiração (S1-02) e exclusão; o token nunca aparece em log. Sprint 1 marcado como concluído no CLAUDE.md.
```

---

## Sprint 2 — Empresas, unidades e equipe ⚠ Decisões D2 e D12

### S2-01 — Empresas, aprovação e políticas de domínio

```text
Sessão S2-01 — Merchants e MerchantPolicy. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §1.1, RF14, RF15, RF21, RN01, RN24 e RN25, §2.5 (MERCHANT e MERCHANT_MEMBER) e a matriz de permissões da §2.6.
Objetivo: empresa com fluxo de aprovação e o motor de permissões de lojista.
Escopo:
- Migration: Merchant, MerchantMember (UNIQUE(merchantId,userId)) e CATEGORY, mais o seed das categorias (D12).
- Domínio: máquina de estados do Merchant (PENDING → APPROVED/REJECTED → SUSPENDED); MerchantPolicy.can(actor, ação, merchantId), cobrindo a matriz de permissões inteira, com testes de tabela; invariante "pelo menos um OWNER".
- API: POST /v1/merchants (quem cria vira OWNER), GET e PATCH /v1/merchants/{id}; admin: GET /v1/admin/merchants?status, POST approve, reject (com motivo) e suspend. GET /v1/categories (público).
- E-mail de aprovação ou reprovação (RF59). /me passa a trazer os vínculos.
- Validação de CNPJ/CPF (dígitos verificadores) como função pura em domain-rules ou contracts, conforme a regra 2 do CLAUDE.md.
Pronto quando: MerchantPolicy com 100% das linhas da matriz testadas; aprovação ponta a ponta via Swagger; empresa não aprovada recebe o código de erro certo ao tentar ações de publicação (preparado para a S3).
```

### S2-02 — Unidades, endereço, geolocalização e horários

```text
Sessão S2-02 — Establishments. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO RF16, RF17 e RF20, §2.5 (ESTABLISHMENT e Geolocalização), §3.4 e risco R8; ADR-004 e ADR-012.
Objetivo: CRUD de unidades com localização PostGIS.
Escopo:
- Migration: Establishment com location geography(Point,4326) como Unsupported + índice GIST (SQL manual revisado na migration), slug único, timezone; OPENING_HOUR.
- Repositório de geolocalização isolado usando TypedSQL para gravar e ler a localização (nada de distância gravada).
- Porta e adaptador: ViaCEP (CEP → endereço) e geocodificação (Google ou Mapbox, conforme env; em dev, um adaptador falso determinístico). Chamadas externas com timeout e erro tratado.
- API: CRUD /v1/merchants/{id}/establishments (com política: MANAGER só nas unidades vinculadas); GET /v1/establishments/{slug} público (dados + "aberto agora", calculado em função pura com testes, incluindo madrugada e fuso).
Pronto quando: crio uma unidade a partir de um CEP, ajusto lat e lng, e a página pública mostra "aberto agora" correto; testes de integração com o PostGIS real.
```

### S2-03 — Convites e membros

```text
Sessão S2-03 — Convites e equipe. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO RF18, RF19, RN24, RN25 e US09; §2.5 (MEMBER_ESTABLISHMENT e INVITATION).
Objetivo: dono e gerente convidam e gerenciam a equipe; a remoção tem efeito imediato.
Escopo:
- Migration: Invitation (token com hash, expiração, papel, unidades) e MemberEstablishment.
- API: CRUD /v1/merchants/{id}/members e /invitations; aceitar convite com conta nova ou existente; alterar papel e unidades; remover. MANAGER só gerencia STAFF (matriz da §2.6). Último OWNER protegido.
- E-mail de convite.
- Teste automatizado: membro removido perde a permissão na próxima chamada (a permissão vem do banco, não do token).
Pronto quando: US09 atendida pela API; o teste de remoção imediata passa.
```

### S2-04 — Upload de imagens (R2 e RustFS)

```text
Sessão S2-04 — Mídia. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §3.4 (Imagens); ADR-011 e ADR-010.
Objetivo: upload direto com URL pré-assinada e pós-processamento no worker.
Escopo:
- Migration: Media (chave, tipo, dimensões, dono, status PENDING/READY/REJECTED).
- POST /v1/media/upload-url (valida tipo e tamanho, escopo da empresa) → URL pré-assinada S3-compatível (RustFS em dev, R2 em staging).
- Primeiro uso real do BullMQ: fila de mídia no worker que valida o arquivo e gera variações (sharp); job de limpeza de uploads órfãos (cron).
- Bull Board protegido (só admin, só fora de prod, ou atrás de auth).
- Associar logo e fotos às unidades.
Pronto quando: envio uma imagem pelo fluxo pré-assinado no ambiente local e ela fica READY com variações; o órfão é limpo pelo job; /health/ready checa o Redis.
```

### S2-05 — Painel: onboarding, unidades, equipe e fila de aprovação

```text
Sessão S2-05 — Painel do Sprint 2. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO RF48, RF51 e RF54, US07, US09 e US11; ADR-009; diário das sessões S2-01 a S2-04.
Objetivo: telas do painel para tudo que a API do Sprint 2 oferece. Nenhuma regra de negócio no front.
Escopo:
- Escolha de empresa (várias por usuário); onboarding da empresa (status "Em análise").
- Unidades: formulário com CEP que preenche o endereço, mapa para confirmar a localização, horários, fotos (fluxo de upload).
- Equipe: convidar, listar, alterar papel e unidades, remover. Botões escondidos conforme o papel, mas a API decide.
- Área admin: fila de empresas pendentes, aprovar ou reprovar com motivo, suspender.
- Página de aceite de convite.
- Testes de componente das telas principais.
Pronto quando: US07, US09 e US11 atendidas ponta a ponta no painel; Sprint 2 marcado como concluído no CLAUDE.md.
```

---

## Sprint 3 — Ofertas ⚠ Decisões D10 e D11

### S3-01 — Domínio e API de ofertas

```text
Sessão S3-01 — Ofertas: domínio e API. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO RF22–RF26, §1.4 (ciclo de vida da oferta e RN01–RN06), §2.5 (OFFER, OFFER_ESTABLISHMENT e version).
Objetivo: oferta com máquina de estados completa e edição segura.
Escopo:
- Antes de codar, me pergunte sobre duas lacunas do diagrama: (a) se uma oferta PAUSED pode ser suspensa pelo admin; (b) o que acontece com os resgates CANCELLED quando o admin libera a oferta (SUSPENDED → ACTIVE).
- Migration: Offer e OfferEstablishment, com CHECK(claimedCount <= totalStock), CHECK das regras de benefício (RN04) e version.
- Domínio (TDD): máquina de estados; validação de publicação (RN02); imutabilidade após o primeiro resgate (RN03); regras de benefício e estoque. Erros de domínio com code em contracts.
- API: CRUD /v1/merchants/{id}/offers (rascunho), publish (agora ou agendado), pause, resume, end, archive; optimistic locking com version (409 em conflito). Política: MANAGER e OWNER; empresa APROVADA (RN01).
Pronto quando: nenhuma transição inválida é possível via API (testes que tentam todas as transições a partir de cada estado); conflito de version testado.
```

### S3-02 — Jobs de ciclo de vida das ofertas

```text
Sessão S3-02 — Jobs das ofertas. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §1.4 (transições feitas por job), RN06; ADR-010.
Objetivo: o worker ativa ofertas agendadas e expira as vencidas.
Escopo:
- Jobs repetíveis (BullMQ) idempotentes e seguros com mais de uma réplica do worker: SCHEDULED → ACTIVE ao atingir startsAt; ACTIVE/PAUSED/SOLD_OUT → EXPIRED ao atingir endsAt.
- Transições feitas por UPDATE condicional (WHERE status = …), reutilizando a máquina de estados do domínio.
- Métricas e logs do job; testes de integração com relógio controlado.
Pronto quando: os testes mostram as transições corretas e a ausência de efeito duplicado com dois workers simultâneos.
```

### S3-03 — Painel de ofertas e dashboard básico

```text
Sessão S3-03 — Painel de ofertas. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO RF49, RF50 e US08, US10; ADR-009.
Objetivo: lojista cria e publica ofertas pelo painel.
Escopo:
- Lista de ofertas com filtro por status (TanStack Table); formulário de oferta (rascunho salvo a qualquer momento, imagem, unidades, vigência, estoque, limites) validado com os schemas de contracts; pré-visualização com o mesmo visual do card do app (usando design-tokens).
- Ações: publicar ou agendar, pausar, retomar, encerrar; tratamento do 409 de version (recarregar e mostrar o conflito).
- Endpoint e tela do dashboard básico: contadores de ofertas ativas, resgates e validações por período (7 e 30 dias) e por unidade (os números de resgate ficam zerados até a S5; deixe pronto).
Pronto quando: US08 atendida ponta a ponta; Sprint 3 marcado como concluído no CLAUDE.md.
```

---

## Sprint 4 — Descoberta e favoritos ⚠ Decisão D4

### S4-01 — Listagem pública, busca e favoritos (API)

```text
Sessão S4-01 — Descoberta: API. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO RF27, RF28, RF45 e RF46, RN06, RN27, RNF08, RNF09, §2.8 (paginação e filtros) e §3.4 (Busca e Cache).
Objetivo: leitura pública rápida e favoritos.
Escopo:
- GET /v1/offers?city&categoryId&q&cursor (só ofertas visíveis; SOLD_OUT só por 24 h); GET /v1/offers/{id} com unidades e estoque restante.
- Busca com Postgres FTS + unaccent + pg_trgm (índices na migration); paginação por cursor estável.
- Cache em Redis das listagens por cidade (TTL curto, invalidação na publicação e na mudança de estado) e Cache-Control nas respostas públicas.
- Favoritos: PUT, DELETE e GET /v1/favorites (por unidade, sem exigir e-mail verificado), com as ofertas ativas de cada unidade.
- Seed volumoso (milhares de ofertas fictícias) e uma medição de p95.
Pronto quando: p95 da listagem < 300 ms com o seed volumoso (mostre como medi); testes de integração de filtros, busca com e sem acento e cursor.
```

### S4-02 — App: explorar, detalhe, unidade e favoritos

```text
Sessão S4-02 — Descoberta: app. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO US01, RF20, RF27, RF28, RF45, RF46, RNF15 e RNF19, §2.4.
Objetivo: visitante e consumidor exploram ofertas no app.
Escopo:
- Escolha de cidade (persistida com Zustand + MMKV); aba Explorar com filtro por categoria, busca e lista infinita (cursor); detalhe da oferta (regras, unidades, validade, estoque, botão "Resgatar" que leva ao login se for visitante e volta depois); página da unidade (dados, mapa estático, ofertas ativas).
- Favoritar e desfavoritar; aba Favoritos.
- Cache persistido do TanStack Query para abrir sem rede (somente leitura) e estados de vazio, erro e offline.
- Deep link upon://oferta/{id}.
Pronto quando: US01 atendida no aparelho; o app abre sem rede mostrando o último conteúdo; acessibilidade verificada com o leitor de tela nas telas novas. Sprint 4 marcado como concluído no CLAUDE.md.
```

---

## Sprint 5 — Resgate, carteira e validação ⚠ Decisões D6 e D7

### S5-01 — TOTP em domain-rules

```text
Sessão S5-01 — TOTP compartilhado. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §2.7 (inteira), RN14–RN16 e risco R6; ADR-008.
Objetivo: implementação única de TOTP para o app e a API, em packages/domain-rules.
Escopo:
- Antes de codar, me confirme dois pontos que o plano não fixa: (a) como o código digitável de 6 dígitos se relaciona com o TOTP de 8 (proposta: o mesmo HMAC, truncado em mod 10^6); (b) a janela real de aceitação com ±1 passo (até ~90 s, não ~60 s) e se isso é aceitável.
- TOTP RFC 6238 (HMAC-SHA1, passo de 30 s, 8 dígitos), funcionando em Node e no Hermes (React Native): escolha uma implementação de HMAC-SHA1 que rode nos dois ambientes sem módulo nativo extra, ou justifique.
- Funções: gerar código para um instante; verificar com janela ±1, devolvendo o passo casado; montar e parsear o payload UPON1.<shortCode>.<totp8> e o código digitável; correção de desvio de relógio (offset do servidor).
- Testes com os vetores oficiais da RFC 6238 (SHA1) e casos de borda (troca de passo, offset negativo, payload malformado).
Pronto quando: os vetores da RFC passam; o mesmo pacote roda num teste dentro do app (jest-expo) e na API.
```

### S5-02 — Resgate, carteira, devolução e expiração (API)

```text
Sessão S5-02 — Claims: API. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO RF32–RF34 e RF37, RN05 e RN07–RN13, §2.5 (CLAIM), §2.7 (bloco "Resgate"), §2.8 (Idempotência); ADR-008 e ADR-012.
Objetivo: resgate atômico e seguro.
Escopo:
- Migration: Claim (shortCode único, secretEncrypted, status, expiresAt, idempotencyKey) e índice parcial para resgates ativos por usuário e oferta.
- POST /v1/offers/{id}/claims com Idempotency-Key obrigatório (resposta guardada no Redis por 24 h): numa transação, valida RN07, RN08 e RN12, incrementa claimedCount atomicamente (respeitando o CHECK e passando a oferta a SOLD_OUT quando zerar), gera o claimSecret (160 bits), cifra com AES-GCM (chave fora do banco, por env, com versão de chave) e devolve o segredo uma única vez.
- GET /v1/claims?status (carteira agrupável por estabelecimento e ordenada por vencimento), GET /v1/claims/{id} (sem o segredo), POST /v1/claims/{id}/return (libera estoque; SOLD_OUT → ACTIVE).
- Job de expiração (RN10, RN11) que libera estoque; CANCELLED quando a oferta ou a empresa for suspensa (conforme a decisão da S3-01).
- Histórico com economia estimada (cálculo em função pura).
- Completar o gancho da exclusão de conta (RN26: anonimizar resgates).
- Testes: concorrência de resgates disputando o último item do estoque; idempotência (dois POST iguais → um cupom).
Pronto quando: US03 atendida pela API; os testes de concorrência e idempotência passam.
```

### S5-03 — Validação: preview e confirm (API)

```text
Sessão S5-03 — Redemptions: API. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO RF38–RF43, RN14–RN23, §2.5 (REDEMPTION), §2.7 (diagrama e tabela de ameaças); ADR-008.
Objetivo: validação no caixa segura contra todas as ameaças da §2.7.
Escopo:
- Migration: Redemption com UNIQUE(claimId); registros de sinais de fraude (só registrar, RN22).
- POST /v1/redemptions/preview {qr | código digitável, establishmentId}: confere status, validade, unidade aceita, vínculo ativo (RN18, consultando o banco), RN20 e TOTP ±1; marca o passo usado (SET NX, TTL 90 s) e trava o claim para o funcionário (60 s); devolve previewId, a oferta, as regras e o primeiro nome do cliente.
- POST /v1/redemptions/confirm {previewId, purchaseAmountCents?} com Idempotency-Key: transação com UPDATE claim … WHERE status = 'CLAIMED' + INSERT redemption + auditoria (RN23); resposta "já utilizado em DD/MM HH:mm na unidade X" na segunda tentativa.
- GET /v1/redemptions?establishmentId (STAFF vê as suas; MANAGER e OWNER veem todas).
- Rate limit por funcionário e por unidade no código digitável; bloqueio após N erros.
- Testes cobrindo CADA linha da tabela de ameaças da §2.7, incluindo duas confirmações simultâneas (só uma passa) e reuso do mesmo código.
Pronto quando: US05 e US06 atendidas pela API; todos os testes de ameaça passam; p95 da validação < 500 ms local.
```

### S5-04 — App do consumidor: carteira e QR

```text
Sessão S5-04 — Carteira e tela do QR. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO RF32–RF37, RN21, RNF18, US03 e US04, §2.4 (tabela de estado: segredos de resgate) e §2.7.
Objetivo: consumidor resgata e usa o cupom, inclusive offline.
Escopo:
- Resgatar a partir do detalhe da oferta (gerando a Idempotency-Key no cliente; dois toques não geram dois cupons); guardar o claimSecret no SecureStore (chave por claimId) e apagá-lo ao concluir, devolver ou expirar.
- Carteira agrupada por estabelecimento e ordenada por vencimento; devolver; histórico (usados, expirados, devolvidos) com economia.
- Tela wallet/[claimId]/use: QR (react-native-qrcode-svg) + código digitável, contador de 30 s, correção de relógio pelo offset do servidor, funciona sem rede; expo-screen-capture (bloqueio no Android, aviso no iOS); brilho e tela ativa; polling a cada 2 s quando online → "Cupom usado" e fecha.
- Testes de componente da tela do QR com relógio falso.
Pronto quando: US03 e US04 atendidas no aparelho, inclusive com modo avião na tela do QR.
```

### S5-05 — App do lojista: modo lojista e validação

```text
Sessão S5-05 — Modo lojista. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO RF38–RF43, US05, US06 e US10, §2.4 (Stack.Protected); ADR-007.
Objetivo: funcionário valida cupons em poucos segundos.
Escopo:
- Alternar para o modo lojista (só aparece com vínculo ativo; Stack.Protected do grupo (merchant) agora real); escolher a unidade de trabalho (persistida).
- Escanear com expo-camera (permissão com texto explicativo) e digitação manual do código; preview com oferta, regras e primeiro nome; valor da compra opcional; confirmar em um toque; erros claros por code (expirado, já usado, outra loja, código inválido, sem internet).
- Histórico de validações da unidade.
- Atualize o dashboard do painel (S3-03) com os números reais de resgates e validações, se ainda faltar.
Pronto quando: US05, US06 e US10 atendidas com dois aparelhos (consumidor e lojista) contra a API local ou de staging. Sprint 5 marcado como concluído no CLAUDE.md.
```

---

## Sprint 6 — Endurecimento e piloto

### S6-01 — Segurança e acessibilidade

```text
Sessão S6-01 — Segurança e acessibilidade. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §1.3 (RNF01–RNF07, RNF13–RNF15), §2.7 (ameaças) e §4.2 (Sprint 6).
Objetivo: revisão de segurança (OWASP ASVS nível 1) e de acessibilidade antes do piloto.
Escopo:
- Checklist ASVS L1 aplicado à API e ao painel, com evidências: headers (Helmet), CORS restrito, cookies, rate limits, mascaramento de dados pessoais em logs e no Sentry, retenção de logs, segredos (gitleaks), dependências vulneráveis (pnpm audit) e regras sugeridas de WAF na Cloudflare (documentadas para eu aplicar).
- Teste automatizado que garante que toda rota não pública exige auth e que rotas de lojista checam a política.
- Acessibilidade no app (leitor de tela, contraste ≥ 4,5:1, fonte dinâmica, alvos ≥ 44 pt) e no painel (teclado, rótulos).
- Gere um relatório em docs/SEGURANCA_MVP.md com os achados e o que foi corrigido; o que não couber vira pendência priorizada.
Pronto quando: nenhum achado alto aberto; relatório commitado.
```

### S6-02 — Testes E2E

```text
Sessão S6-02 — E2E. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §3.1 e §3.2 (Testes), §3.6 e §4.2 (Sprint 6).
Objetivo: fluxos críticos cobertos de ponta a ponta.
Escopo:
- Maestro: consumidor resgata e mostra o QR; lojista valida (com dados preparados por seed específico de E2E).
- Playwright: lojista entra no painel, cria e publica uma oferta; admin aprova uma empresa.
- Integração ao CI (Playwright no CI; Maestro documentado para rodar local ou no EAS, conforme o custo).
Pronto quando: os dois conjuntos passam de forma estável (3 execuções seguidas).
```

### S6-03 — Produção, lojas e piloto ⚠ Decisões D4 e D13; depende de contas

```text
Sessão S6-03 — Produção e piloto. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §3.5, §4.2 (Sprint 6), riscos R2, R4, R5 e R10; docs/OPERACAO.md.
Objetivo: colocar o MVP em produção e preparar o piloto. Não crie contas nem recursos pagos: prepare e me dê um checklist.
Escopo:
- Ambiente de produção espelhando staging (Railway, Supabase, Pages, R2, domínio), alertas (erro, latência, fila parada, uptime) e backups com um teste real de restauração documentado.
- Fluxo de release: tag vX.Y.Z → produção com aprovação; CHANGELOG gerado dos commits; versão mínima do app (X-App-Version → 426).
- Rascunhos para eu revisar (não são texto jurídico final): termos de uso, política de privacidade (LGPD), textos de permissão (câmera, notificações) e ficha das lojas (descrição, palavras-chave, contas de teste para revisores).
- EAS Build production + envio para TestFlight e teste interno do Google Play.
- Roteiro do piloto: onboarding assistido de 1 a 3 lojistas, métricas a acompanhar e critério de sucesso (§4.2).
Pronto quando: produção no ar com /health/ready ok; builds nas trilhas de teste das lojas; checklist do piloto pronto. MVP marcado como "em piloto" no CLAUDE.md.
```

---

## Depois do MVP

As fases F2 a F5 (§4.2) seguem o mesmo formato. Quando chegar a hora, peça numa sessão própria:

```text
Sessão de planejamento — Fase <F2|F3|F4|F5>. Siga o protocolo de docs/PROMPTS_SESSOES.md.
Leia: PLANEJAMENTO §4.2 (linha da fase), os RFs marcados com essa fase, §5 (decisões ligadas) e as últimas 10 entradas do diário.
Objetivo: quebrar a fase em sessões no mesmo formato deste arquivo (ID, prompt, "Pronto quando") e acrescentá-las a docs/PROMPTS_SESSOES.md. Nenhum código.
```
