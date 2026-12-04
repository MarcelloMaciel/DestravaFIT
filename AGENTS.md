# Regras do Projeto DestravaFIT

Sempre que você criar, remover, renomear ou modificar funcionalidades, rotas, componentes principais, migrations SQL, scripts ou configurações no projeto **DestravaFIT**, você **DEVE**:

1. Atualizar as seções descritivas pertinentes do arquivo `README.md` (ex.: novas funcionalidades, rotas, comandos ou tecnologias adicionadas).
2. Executar `npm.cmd run docs:sync` (ou `node scripts/update-readme-structure.mjs`) para atualizar automaticamente as métricas e a árvore completa de arquivos no `README.md`.
3. Validar com `npm.cmd run docs:check`, `npm.cmd run typecheck`, `npm.cmd run lint` e `npm.cmd test` antes de commitar ou enviar alterações ao GitHub.
4. Ao utilizar `npm.cmd run git:salvar` ([scripts/rotina-salvar-git.ps1](scripts/rotina-salvar-git.ps1)), a sincronização do `README.md` já é executada automaticamente antes do commit.
