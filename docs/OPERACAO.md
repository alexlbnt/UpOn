# UPON — Operação

Ambientes, deploy, variáveis e custos. Nenhum valor secreto entra aqui: o repositório é público.

> **Situação (28/12/2026):** staging no ar, com deploy automático a cada merge na `main` com CI verde (`STAGING_ENABLED` = `true`). Produção só preparada, sem contas.

## 1. Ambientes

| | dev | staging | produção |
|---|---|---|---|
| Quando atualiza | na sua máquina | merge na `main` com CI verde | tag `vX.Y.Z` + aprovação manual (preparado, sem contas) |
| Banco | Docker, porta 5433 | projeto próprio no Supabase | outro projeto no Supabase |
| API, worker e Redis | local | Railway, ambiente `staging` | Railway, ambiente `production` |
| Painel | `localhost:5173` | Pages, projeto próprio + preview por PR | Pages, outro projeto |
| App (canal do EAS) | Expo Go ou `development` | `preview` | `production` |

Staging usa só dados fictícios, nunca cópia de produção.

## 2. Como o deploy funciona

`cd-staging.yml` e `cd-production.yml` chamam o mesmo `deploy.yml`, que para na primeira falha:

1. compila o painel e os pacotes do app;
2. publica a **API**: o Railway monta a imagem, roda `prisma migrate deploy` e só troca a versão se o `/v1/health/ready` responder;
3. confere a API pela internet;
4. publica o **worker** (mesmo Dockerfile, outro comando);
5. publica o **painel** no Cloudflare Pages;
6. publica o **EAS Update** no canal do ambiente.

- **Repetir um deploy:** Actions → *CD staging* → *Run workflow*.
- **Migrations:** a versão antiga da API ainda atende enquanto a migration roda. Por isso, mudança destrutiva sempre em dois passos (CLAUDE.md).
- **Infraestrutura do Railway:** descrita em [`.railway/railway.ts`](../.railway/railway.ts) e aplicada à mão, nunca pelo CD. **Tirar um recurso do arquivo faz o `apply` apagá-lo.** Leia sempre o `plan` antes.

### Voltar atrás

| Parte | Como |
|---|---|
| API e worker | Railway → serviço → *Deployments* → *Rollback* no deploy anterior. A migration **não** é desfeita |
| Painel | Pages → projeto → *Deployments* → *Rollback* |
| App | em `apps/mobile`: `npx eas-cli@28.5.0 update:rollback` |

## 3. Variáveis por serviço

### Railway

As marcadas com "painel" são definidas à mão no Railway; as outras vêm do `railway.ts`.

| Variável | api | worker | Origem | Conteúdo |
|---|:-:|:-:|---|---|
| `NODE_ENV`, `APP_ENV`, `LOG_LEVEL` | ✓ | ✓ | `railway.ts` | `production`, `staging` ou `production`, `info` |
| `PORT` | ✓ | | `railway.ts` | `3000` |
| `CORS_ORIGINS` | ✓ | | painel | staging: `https://<painel>.pages.dev,https://*.<painel>.pages.dev`. O curinga libera os previews e é recusado em produção |
| `DATABASE_URL` | ✓ | | painel | Supabase, porta **6543** (abaixo) |
| `DIRECT_URL` | ✓ | | painel | Supabase, porta **5432** (abaixo). Só as migrations usam |
| `REDIS_URL` | ✓ | | `railway.ts` | Referência ao Redis do próprio projeto |
| `TRUST_PROXY` | ✓ | | `railway.ts` | `true`: o rate limit por IP lê o `X-Real-IP`, que a borda do Railway sobrescreve |
| `WEB_BASE_URL` | ✓ | | painel | Endereço do painel, sem barra no fim. É para onde apontam os links dos e-mails |
| `RESEND_API_KEY` | ✓ | | painel | Chave do Resend só com permissão de envio |
| `MAIL_FROM` | ✓ | | painel | `UPON <onboarding@resend.dev>` enquanto não houver domínio próprio |
| `JWT_PRIVATE_KEY` | ✓ | | painel | Chave EC P-256 (PEM) em base64, **diferente em cada ambiente** |
| `JWT_ACTIVE_KID` | ✓ | | painel | Identificador da chave, como `staging-1` |
| `JWT_PUBLIC_KEYS` | ✓ | | painel | Opcional. Só durante a troca da chave (abaixo) |

Sem uma dessas variáveis, exceto as opcionais, a versão nova da API não sobe e a atual continua no ar.

### E-mail e chave do JWT (antes do merge da S1-01)

1. Criar a conta gratuita no Resend e uma chave de API com permissão *Sending access*. **Sem domínio próprio (D13), o Resend só entrega no e-mail da própria conta**: em staging, cadastre-se com ele.
2. Gerar a chave do JWT no Git Bash e colar a saída no Railway, sem salvá-la em outro lugar:
   ```bash
   openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 | base64 -w0
   ```
3. No Railway, ambiente `staging`, serviço `api`: definir as cinco variáveis marcadas com "painel" que faltam.
4. No PowerShell, na branch com o `railway.ts` novo: `config plan --environment staging`, conferir que nada é apagado, e `config apply --environment staging`.
5. Fazer o merge. Depois, conferir que `/v1/health/ready` mostra `"redis":"ok"`.
6. Conferir o limite por IP: seis chamadas a `/v1/auth/forgot-password` pelo Wi-Fi devem terminar em 429, e uma pelo 4G deve dar 200. Se a do 4G também der 429, a API está vendo o IP do proxy.

### Trocar a chave do JWT

Ninguém é deslogado: os tokens emitidos com a chave antiga continuam aceitos até vencer (15 min).

1. No Git Bash, gerar a chave nova. O primeiro comando mostra a privada, em base64; o segundo, a pública dela:
   ```bash
   openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 | tee nova.pem | base64 -w0; echo
   openssl pkey -in nova.pem -pubout | base64 -w0; echo
   ```
2. Pegar também a pública da chave **atual**: `echo '<JWT_PRIVATE_KEY atual>' | base64 -d | openssl pkey -pubout | base64 -w0`.
3. Preparar: definir `JWT_PUBLIC_KEYS` como `{"<kid nova>":"<pública nova>"}` e publicar. A API passa a aceitar a chave nova, sem usá-la ainda.
4. Trocar, de uma vez só: `JWT_PRIVATE_KEY` e `JWT_ACTIVE_KID` com os valores novos, e `JWT_PUBLIC_KEYS` como `{"<kid atual>":"<pública atual>"}`. Publicar. A `kid` ativa não pode aparecer em `JWT_PUBLIC_KEYS`: a API não sobe.
5. Depois de 15 minutos, esvaziar `JWT_PUBLIC_KEYS`, publicar e apagar o `nova.pem`.

**Chave vazada:** pule o passo 3 e deixe `JWT_PUBLIC_KEYS` vazia no passo 4. Os tokens antigos param de valer na hora, com `UNAUTHENTICATED`, e quem estava usando o app ou o painel pode precisar entrar de novo.

### Banco (Supabase)

Copie o endereço em *Connect*: o host do pooler não dá para deduzir da região. Caracteres especiais da senha precisam de URL encoding.

```text
DATABASE_URL=postgresql://postgres.<ref>:<senha>@<host-do-pooler>:6543/postgres?uselibpqcompat=true&sslmode=require
DIRECT_URL=postgresql://postgres.<ref>:<senha>@<host-do-pooler>:5432/postgres?sslmode=require
```

- **`DATABASE_URL`: pooler em modo transação.** O `uselibpqcompat=true` é obrigatório: sem ele, o driver `pg` tenta validar o certificado do Supabase com as CAs do sistema e a conexão falha. Com ele, a conexão é criptografada, mas **não confere a identidade do servidor**. Em produção, trocar por `sslmode=verify-full` com o certificado do Supabase.
- **`pgbouncer=true` não é necessário.** Esse parâmetro desligava os prepared statements do motor antigo do Prisma. O adaptador `pg` do Prisma 7 não usa statements nomeados, a menos que se configure `statementNameGenerator`: não configure.
- **`DIRECT_URL`: pooler em modo sessão**, e não a conexão direta (`db.<ref>.supabase.co`). A direta só responde em IPv6, que vem desligado no Railway. Migration nunca passa pela porta 6543.

### GitHub (*Settings → Environments*)

| Nome | Tipo | `staging` | `preview` | `production` |
|---|---|:-:|:-:|:-:|
| `API_URL` (sem barra no fim nem `/v1`) | variável | ✓ | ✓ (a de staging) | ✓ |
| `CLOUDFLARE_ACCOUNT_ID` | variável | ✓ | ✓ | ✓ |
| `PAGES_PROJECT` | variável | ✓ | ✓ (o de staging) | ✓ |
| `CLOUDFLARE_API_TOKEN` | segredo | ✓ | ✓ | ✓ |
| `RAILWAY_TOKEN` | segredo | ✓ | | ✓ |
| `EXPO_TOKEN` | segredo | ✓ | | ✓ |

Variáveis **do repositório** (*Settings → Secrets and variables → Actions → Variables*): `STAGING_ENABLED` e `PRODUCTION_ENABLED`. Só o valor `true` liga.

### Painel e app

- **Painel:** `VITE_API_URL` vem da `API_URL` do GitHub. Nada a configurar no Cloudflare.
- **App:** `EXPO_PUBLIC_API_URL` fica no EAS, ambiente `preview` (e `production`). `APP_VARIANT` já está no `eas.json` e no workflow. `EXPO_PUBLIC_SENTRY_DSN` é opcional.

## 4. Checklist de setup do staging

Os nomes de menus podem variar.

### 4.1 Supabase

- [x] Criar o projeto `upon-staging` na região **East US (North Virginia)**, a mesma do Railway, e guardar a senha do banco.
- [x] *Database → Extensions*: habilitar `postgis`, `unaccent` e `pg_trgm` no schema **`extensions`**, **antes do primeiro deploy**. Sem isso a migration as criaria em `public`, e o PostGIS não pode ser movido depois.
- [x] *Settings → API*: **desligar a Data API**. Não a usamos (ADR-003), e ela publica o schema `public`, onde ficam `users` e `sessions`.
- [x] Em *Connect*, copiar os endereços *Transaction pooler* e *Session pooler*.

### 4.2 Railway

- [x] Criar a conta e, num plano pago, **definir os limites de gasto** (seção 5) antes de tudo. O staging está no Free, que não cobra e aceita só um projeto.
- [x] Na raiz do repositório, **no PowerShell** (no Git Bash, o `config` falha dizendo que a CLI é antiga):
  ```powershell
  npx @railway/cli@5.91.2 login
  npx @railway/cli@5.91.2 init --name upon
  npx @railway/cli@5.91.2 environment new staging
  npx @railway/cli@5.91.2 config plan --environment staging    # leia antes de aplicar
  npx @railway/cli@5.91.2 config apply --environment staging
  ```
  O plano deve **criar** `redis`, `api` e `worker`, sem apagar nada.
- [x] No ambiente `staging`, serviço `api`: definir `DATABASE_URL`, `DIRECT_URL` e `CORS_ORIGINS` (esta depois do passo 4.3).
- [ ] Serviços `api`, `worker` e Redis: conferir a região **US East (Virginia)**. O plano Free não deixa escolher.
- [x] Serviço `api` → *Networking*: gerar o domínio, porta `3000`. Esse endereço é a `API_URL`.
- [x] *Project Settings → Tokens*: criar um token do ambiente `staging` → `RAILWAY_TOKEN`.

### 4.3 Cloudflare

- [x] Criar a conta. O *Account ID* aparece na visão geral.
- [x] Criar o projeto do Pages por upload direto, **sem** conectar ao Git:
  ```bash
  npx wrangler@4.177.0 login
  npx wrangler@4.177.0 pages project create upon-painel-staging --production-branch main
  ```
  Use no `CORS_ORIGINS` o endereço que o comando mostrar. Se o nome já existir, o Cloudflare acrescenta um sufixo.
- [x] Criar um token de API com a permissão *Account → Cloudflare Pages → Edit* → `CLOUDFLARE_API_TOKEN`.
- [ ] R2: criar o bucket `upon-media-staging`, privado. **Pode esperar a S2-04**, primeira sessão que o usa. Exige meio de pagamento cadastrado, mesmo na faixa gratuita.

### 4.4 Expo (EAS)

- [x] Criar a conta e, em `apps/mobile`:
  ```bash
  npx eas-cli@28.5.0 login
  npx eas-cli@28.5.0 init --account alexlbnt
  npx eas-cli@28.5.0 env:set preview --name EXPO_PUBLIC_API_URL --value <API_URL> --visibility plaintext
  ```
- [x] Colar o id do projeto em `EAS_PROJECT_ID`, no [`app.config.ts`](../apps/mobile/app.config.ts), e abrir um PR. O `init` cria o projeto, mas termina com erro porque não consegue editar esse arquivo.
- [x] Criar um *access token* em expo.dev → `EXPO_TOKEN`.

### 4.5 GitHub

- [x] Criar os ambientes e preencher a tabela da seção 3:
  - `staging`: só a branch `main`;
  - `preview`: sem restrição de branch;
  - `production` (**ainda não criado**; pode ficar para depois): você como *required reviewer* e só tags `v*`.
- [x] Depois do PR do `EAS_PROJECT_ID`, criar a variável do repositório `STAGING_ENABLED` = `true`.
- [x] Actions → *CD staging* → *Run workflow*.

### 4.6 App no aparelho

- [x] Com a `main` atualizada e sem alterações locais, em `apps/mobile`, no PowerShell:
  ```powershell
  $env:EXPO_PUBLIC_API_URL = '<API_URL>'
  npx eas-cli@28.5.0 build --profile preview --platform android
  ```
  A variável é necessária no terminal, mesmo já estando no EAS: o `eas-cli` lê o `app.config.ts` antes de baixar as variáveis.
  Na primeira vez, aceite a criação da keystore pelo EAS.
- [x] Abrir o link do build no Android, permitir a instalação de fontes desconhecidas e instalar o APK.

**iPhone:** exige conta paga da Apple (US$ 99/ano), adiada na D13. Até lá, use o Expo Go.

### 4.7 Conferência (fecha a Fase 0)

- [x] `<API_URL>/v1/health/ready` responde `"status":"ok"` com `"database":"ok"`.
- [x] O painel de staging abre e mostra a versão da API.
- [x] O APK mostra a versão da API de staging.
- [x] Um PR que mude o painel ganha um preview que também mostra a versão da API.

## 5. Limites e alertas de gasto

Valores conferidos em 28/12/2026; confirme na página de preços antes de contratar.

| Serviço | Plano para staging | Limite | Configurar |
|---|---|---|---|
| **Railway** | Free: US$ 5 de uso por mês, 3 serviços (os nossos três), todos dormem. Hobby: US$ 5/mês, com US$ 5 de uso incluído | No Free, os serviços param quando o crédito acaba | *Workspace → Usage*: alerta em US$ 5 e limite rígido em US$ 10 (o mínimo). O limite rígido **derruba tudo**, inclusive produção se estiver no mesmo workspace |
| **Supabase** | Free: 500 MB, 2 projetos ativos | Pausa após cerca de uma semana com pouca atividade; reative no painel | Free não cobra. No Pro, manter o *spend cap* ligado (não cobre compute) |
| **Cloudflare** | Pages gratuito; R2 com 10 GB por mês grátis | O R2 **não tem teto**: passou da faixa, cobra | *Billing → Billable Usage → Create budget alert*. Só avisa, não corta |
| **Expo** | Free: 15 builds Android e 15 iOS por mês, updates para 1.000 usuários | Fila de baixa prioridade | Não cobra excedente |

- **Sono (R10):** em staging a `api` dorme sem tráfego, e a primeira chamada depois disso pode demorar ou dar 502; tente de novo.
- **Worker:** no Free ele também dorme. Quando houver filas (a partir da S1), isso atrasa os jobs; aí vale passar ao Hobby.

## 6. Problemas comuns

| Sintoma | Causa provável |
|---|---|
| Deploy para em "Conferir a configuração do ambiente" | Falta variável ou segredo no ambiente do GitHub; a mensagem diz qual |
| Migration falha com `Connection url is empty` | `DIRECT_URL` ausente no serviço `api` |
| `self-signed certificate` no log da API | Falta `uselibpqcompat=true` na `DATABASE_URL` |
| `ENETUNREACH` | Foi usada a conexão direta do Supabase, que é só IPv6 |
| `/health/ready` com `"database":"error"` depois de dias parado | Projeto do Supabase pausado |
| Painel abre, mas não fala com a API | Endereço do painel fora do `CORS_ORIGINS`, ou API acordando |
| `eas-cli` falha com `config --json --type public exited with non-zero code` | `EXPO_PUBLIC_API_URL` ausente no terminal ou no passo do workflow |
| O update não chega ao app | O build é de outro fingerprint (mudou dependência ou config nativa): gere um build novo |

## 7. Pendente para produção

- Contas próprias, domínio e nome definitivos (D13).
- `sslmode=verify-full` com o certificado do Supabase.
- Token do Cloudflare separado: a permissão do Pages vale para **todos** os projetos da conta, então o token do `preview` também alcançaria o painel de produção.
- Backup com restauração testada (S6).
