# UPON — Diário de sessões

Uma entrada por sessão do Claude Code, da mais antiga para a mais nova. Formato e protocolo em [`PROMPTS_SESSOES.md`](PROMPTS_SESSOES.md).

## 2026-12-23 · 00 — Decisões de produto e acertos na documentação
- Feito: dúvidas D1–D16 respondidas e registradas na coluna "Resposta" da §5 do planejamento; referência ao `ANALISE_UPON.md` removida (cabeçalho e §6); §4.3 alinhado com a realidade (repositório público `alexlbnt/UpOn`, push direto na `main` só até o CI existir, proteção da `main` ativada junto com o CI); README avisa que o "Como rodar" vale a partir da Fase 0; CLAUDE.md atualizado (repositório público, status); este diário criado.
- Decisões tomadas (e por quê): D5 visitante navega sem login; D8 só e-mail no MVP; D9 sem CPF/telefone no MVP; D15 dev solo, sem data-alvo (revisão com IA + autorrevisão); D16 repositório público (portfólio) e `App_Upon` arquivado; D13 adiada para até o S6 (staging usa subdomínios dos provedores); D1–D4, D6, D7, D10–D12 e D14 seguem a sugestão do plano. Nenhuma resposta muda a tabela "Decisões já tomadas", então não houve ADR novo. `ANALISE_UPON.md` não será versionado (a §6 já resume as lições).
- Pendências / dívidas: Alexandre informar a lista de categorias (D12, antes do S2) e a cidade e os bairros do piloto (D4, antes do S4); providenciar domínio e contas Apple/Google (D13, até o S6; a Apple pode levar semanas); arquivar `App_Upon` no GitHub; com o repositório público, o gitleaks no CI (F0-09) passa a ser essencial.
- Como testar: ler a §5 e a §4.3 do `docs/PLANEJAMENTO_UPON.md` e o README; `grep -rn ANALISE_UPON docs/PLANEJAMENTO_UPON.md README.md CLAUDE.md` não deve achar nada.
- Próxima sessão: F0-01
