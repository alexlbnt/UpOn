# @upon/domain-rules

Funções puras compartilhadas entre API, app e painel. Regra de negócio **não** entra aqui: fica em `apps/api/src/modules/*/domain`.

| Função | Exemplo |
|---|---|
| `formatCents(1234)` | `R$ 12,34` |
| `formatDate('2026-12-24T17:05:00Z')` | `24/12/2026` |
| `formatDateTime('2026-12-24T17:05:00Z')` | `24/12/2026 14:05` |

As datas saem em `America/Sao_Paulo`. Valor não inteiro, data inválida ou data sem fuso lançam `RangeError`.
