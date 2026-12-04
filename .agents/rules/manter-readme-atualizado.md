---
trigger: always_on
description: Mantém o README.md sempre sincronizado com a estrutura de pastas, métricas e funcionalidades do DestravaFIT após qualquer mudança.
---

# Regra Obrigatória: Manter o README.md Atualizado

Em qualquer tarefa que altere arquivos, funcionalidades, rotas, scripts, migrations ou dependências no repositório **DestravaFIT**:

1. Atualize as seções descritivas do `README.md` caso novas telas, rotas, fluxos ou comandos tenham sido criados ou alterados.
2. Execute `node scripts/update-readme-structure.mjs` (ou `npm.cmd run docs:sync`) antes de concluir a tarefa ou fazer commit, garantindo que `<!-- AUTO-METRICS -->` e `<!-- AUTO-STRUCTURE -->` reflitam exatamente o estado atual do repositório.
3. Confirme que `node scripts/update-readme-structure.mjs --check` passa sem divergências.
