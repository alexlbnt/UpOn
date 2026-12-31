# ADR-014 — Tolerância de 10 s no reuso do refresh token

- **Status:** aceito
- **Data:** 2026-12-31
- **Referência:** `docs/PLANEJAMENTO_UPON.md` §2.6; ajusta só a regra de detecção de reuso do ADR-006

## Contexto

O ADR-006 manda revogar a família inteira quando um refresh já rotacionado é apresentado de novo. Aplicada ao pé da letra, a regra desloga usuários legítimos em dois casos comuns: a resposta do refresh se perde na rede (o app fica só com o token antigo) e duas renovações saem ao mesmo tempo (duas abas do painel). O servidor guarda só o hash, então não consegue devolver de novo o token que já emitiu.

## Decisão

Por **10 segundos** após a primeira rotação, o refresh anterior ainda é aceito e gera **outra sessão na mesma família**. Depois disso, vale a regra do ADR-006: a família inteira é revogada, com `SESSION_REVOKED`.

- A janela conta do primeiro uso. Repetir dentro dela não a estende.
- Sessão revogada (logout, troca de senha, reuso) não tem tolerância.
- As mudanças nas sessões de um usuário são serializadas por uma trava na linha dele, para um refresh simultâneo não escapar de um logout.

## Alternativas consideradas

- **Modo estrito, sem tolerância:** detecta todo reuso, mas desloga usuários legítimos em rede ruim.
- **Recusar a segunda chamada com 409, sem revogar:** resolve as abas simultâneas, mas não a resposta perdida.

## Consequências

- ✅ Rede instável e abas simultâneas não derrubam a sessão.
- ⚠️ Um token roubado e usado nos mesmos 10 s não é detectado na hora: o atacante fica com uma sessão da família até o logout, a troca de senha ou um reuso posterior.
- ⚠️ A renovação única por vez (single-flight) continua necessária nos clientes, para não criar sessões à toa.
