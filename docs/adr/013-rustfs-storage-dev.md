# ADR-013 — RustFS como storage S3 em desenvolvimento

- **Status:** aceito
- **Data:** 2026-12-24
- **Referência:** `docs/PLANEJAMENTO_UPON.md` §3.5; substitui só a menção ao MinIO no ADR-011

## Contexto

O ADR-011 previa o MinIO para simular o R2 em desenvolvimento. O repositório do MinIO foi arquivado, a edição comunitária passou a ser distribuída só como código-fonte e as imagens `minio/minio` e `minio/mc` não podem mais ser baixadas do Docker Hub nem do quay.io (verificado em 24/12/2026).

## Decisão

Usar o **RustFS** (`rustfs/rustfs`, versão fixada) no `docker-compose` de dev. O restante do ADR-011 continua valendo: R2 em staging e produção, com upload pré-assinado. O código da API usa só a API S3 padrão, configurada pelas variáveis `S3_*`.

## Alternativas consideradas

- **SeaweedFS:** maduro e ativo, mas com mais componentes do que o ambiente de dev precisa.
- **Espelhos não oficiais do MinIO:** seguem o plano original, mas dependem de terceiros e não recebem correções de segurança.

## Consequências

- ✅ Imagem disponível, licença Apache-2.0 e projeto ativo.
- ✅ Testados na versão 1.1.0: criação de bucket, `PUT`/`GET`/`DELETE` pré-assinados, recusa de assinatura ou `Content-Type` diferentes e CORS.
- ⚠️ Projeto mais novo: pode divergir do R2 em casos menos comuns. O fluxo de upload também precisa ser validado em staging, com o R2 real.
