# @upon/contracts

Única fonte de schemas Zod, enums, tipos e códigos de erro (ADR-005). Nada daqui é duplicado em app, painel ou API.

- **Organização:** uma pasta por domínio (`auth/`, `offers/`…); `common/` tem ids, datas, dinheiro, paginação e erros. Tudo sai por `src/index.ts`.
- **Nomes:** `xSchema` é o schema Zod e `X` é o tipo. Nos enums e em `ErrorCode`, `X` também é o objeto: `OfferStatus.ACTIVE`.
- **OpenAPI 3.1:** todo schema exportado precisa virar JSON Schema 2020-12. `src/openapi.test.ts` confere, então `z.date()` e `.transform()` não passam.
- **Nome no OpenAPI:** schema usado em rota leva `.meta({ id: 'Nome' })`, que vira o nome do componente e do tipo no `@upon/api-client`. Depois de mudar um schema, rode `pnpm api:generate`.
- **Enums** espelham o modelo de dados (planejamento §2.5) e os enums do banco.
- **Códigos de erro** publicados não mudam de nome. Apps antigos podem receber códigos novos: trate um código desconhecido como erro genérico.
