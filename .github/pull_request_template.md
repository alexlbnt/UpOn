<!-- Título em Conventional Commits, com escopo: feat(api): … · Ele vira a mensagem do squash merge. -->

## Contexto

<!-- O que muda e por quê. Cite a sessão, o ADR ou a issue. -->

## Como testar

1.

## Prints

<!-- Antes e depois, se mexe em tela do app ou do painel. Senão, "não se aplica". -->

## Checklist

- [ ] **Testes:** o comportamento novo ou corrigido está coberto
- [ ] **Migrations:** não há, ou foram geradas pelo Prisma, revisadas e não editam uma já aplicada (mudança destrutiva em dois passos)
- [ ] **Impacto no contrato:** não há, ou `pnpm api:generate` foi rodado e versionado, sem quebrar as versões do app já publicadas
- [ ] Documentação atualizada (`CLAUDE.md`, READMEs, ADR), se necessário
- [ ] Reli o diff inteiro; não há segredo, token nem dado pessoal
