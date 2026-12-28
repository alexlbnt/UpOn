# @upon/api-client

Cliente da API e hooks do TanStack Query usados pelo app e pelo painel (ADR-005).

```
contracts (Zod) → apps/api → docs/api/openapi.json → Orval → src/generated
```

| Pasta | Conteúdo |
|---|---|
| `src/generated/` | Saída do Orval. **Versionada, mas nunca editada à mão** |
| `src/http/` | Escrito à mão: configuração, `request` (mutator do Orval) e `ApiError` |

Mudou um schema ou uma rota? Rode `pnpm api:generate` na raiz e faça commit do resultado. O `pnpm api:check` falha se algo ficou para trás. Nenhum dos dois precisa de banco, `.env` ou API no ar.

## Uso

```ts
// Uma vez, na subida do app, antes de qualquer hook:
configureApiClient({
  baseUrl: 'http://localhost:3000', // por ambiente, sem o /v1
  appVersion: '1.0.0',
  getAccessToken: () => session.accessToken, // opcional; lido a cada chamada, pode ser assíncrono
});

const { data, error } = useHealthLive(); // data: HealthResponse · error: ApiError<ProblemDetails>
```

- **Nomes:** `OffersController.list` vira `useOffersList`, `offersList` e `getOffersListQueryKey`.
- **Tipos e enums:** importe de `@upon/contracts`. Os do código gerado são internos e equivalentes.
- **Cabeçalhos:** `X-App-Version`, `X-Request-Id` e, se houver token, `Authorization`.

## Erros

Toda falha é um `ApiError`, menos o cancelamento, que passa direto para o TanStack Query.

| Campo | Significado |
|---|---|
| `status` | Status HTTP. `undefined`: não houve resposta (sem rede) |
| `code` | `ErrorCode` do contrato. `undefined`: trate como erro genérico (código que este app ainda não conhece, ou resposta fora do padrão) |
| `errors` | Erros por campo (422) |
| `requestId` | Id para achar a chamada nos logs da API |
| `body` | Corpo recebido, sem validação. No 503 do `/health/ready`, é o `HealthResponse` |
