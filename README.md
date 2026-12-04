# DestravaFIT — Facilitador Visual de Treinos para Iniciantes

Aplicativo web **Mobile-First**, instalável como **PWA no iPhone/Android** e preparado para empacotamento nativo na App Store iOS via **Capacitor (Ionic)** a partir de uma base única em React + TypeScript.

O **DestravaFIT** foi projetado para eliminar a fricção de quem está começando na academia: mostra imediatamente a execução correta em vídeo curto e instruções escaneáveis em 5 segundos, permite operar com uma só mão, roda leve em 4G/5G e funciona **100% offline-first** mesmo sem internet ou conta cadastrada.

---

## Visão Geral Atual (Sincronizada Automaticamente)

<!-- AUTO-METRICS:START -->
| Métrica do Projeto | Valor Atual |
| :--- | :--- |
| **Exercícios no catálogo** | **60 exercícios** (todos os 6 grupos musculares e 4 equipamentos) |
| **Mídias otimizadas em loop** | **60 vídeos MP4 H.264** + **60 thumbnails WebP** |
| **Migrations SQL (Supabase)** | **3 arquivos** em `supabase/migrations/` |
| **Suítes de teste (Vitest)** | **5 suítes automatizadas** em `src/test/` |
| **Plataformas suportadas** | Web Mobile-First + PWA (iOS/Android) + App iOS nativo (Capacitor 7) |
<!-- AUTO-METRICS:END -->

---

## Principais Funcionalidades

### 1. Catálogo Visual e Busca Tolerante (`HomePage`)
- **60 exercícios essenciais** em português cobrindo **Peito (10)**, **Costas (11)**, **Pernas & Glúteos (15)**, **Ombros (8)**, **Braços (9)** e **Abdômen/Core (7)** nos 4 equipamentos (**Peso corporal**, **Halteres**, **Máquinas** e **Barra**).
- **Busca tolerante a nomes populares e erros de digitação** (*"puxada frente"*, *"serrote"*, *"peck deck"*, *"hip thrust"*, *"agachamnto"*), combinada com filtros de **Grupo Muscular**, **Equipamento**, **Nível** (`Iniciante`, `Intermediário`, `Avançado`) e **Favoritos**.
- **Aviso educativo discreto** no primeiro acesso informando que o aplicativo não substitui profissional de Educação Física ou médico.

### 2. Player Visual iOS-First & Guia em 5 Segundos (`ExerciseDetailPage`)
- **Demonstração acima da dobra (*above the fold*):** `<video autoplay loop muted playsinline>` (com `defaultMuted`, atributo `muted` e `webkit-playsinline` para Safari iOS 13–18 e `WKWebView`), controles de **Play/Pause** e **Câmera Lenta (`0.5x`)**.
- **Resiliência no iOS:** fallback automático quando o **Modo Pouca Energia** do iPhone bloqueia autoplay, respeito a `prefers-reduced-motion`, pausa/retomada automática via `IntersectionObserver` e suporte aos 3 formatos no modelo `Exercise` (`'video' | 'gif' | 'image'`) + `fallbackPrompt` para pipelines futuros de IA.
- **Guia escaneável:** 1. Posição Inicial, 2. Movimento (3–4 passos numerados), 3. Erros Comuns e 4. Dica de Respiração.
- **Aparelho ocupado? Substitutos Inteligentes:** recomenda alternativas equivalentes do mesmo grupo muscular e padrão biomecânico.

### 3. Plano Personalizado por Foco (`/plano`)
- **Questionário em 4 passos rápidos** que gera automaticamente divisão semanal (`2x` a `5x`), fichas (`Treino A` a `E`), séries, repetições e intervalos calibrados conforme:
  - **Objetivo/Foco:** *Começar do Zero & Adaptação*, *Emagrecimento & Condicionamento*, *Hipertrofia*, *Foco Glúteos & Pernas*, *Superiores & Postura* ou *Força & Base Estrutural*;
  - **Nível** e **tempo disponível** (`30`, `45` ou `60 min`);
  - **Equipamentos disponíveis** (*Academia Completa*, *Preferência por Máquinas*, *Halteres + Peso Corporal* ou *Apenas Peso Corporal*);
  - **Proteção articular opcional** (*Sem restrições*, *Proteger joelhos*, *Proteger lombar* ou *Proteger ombros*).

### 4. Montador de Fichas, Modo Treino e Cronômetro Resiliente (`/treinos` e `/treino/:workoutId/ativo`)
- **3 treinos prontos para iniciantes** (*Adaptação Full Body*, *Treino A — Superiores*, *Treino B — Inferiores*) + **Montador personalizado** com multi-seleção e reordenação ergonômica (↑/↓).
- **Modo Treino ativo:** rastreador individual de séries (`S1 · S2 · S3`), memória automática de carga (`kg`), troca temporária em 1 toque quando o aparelho estiver ocupado (`"Substituído hoje"`), expansão completa do vídeo/guia em Bottom Sheet, histórico de consistência, **Screen Wake Lock** e **Backup/Restauração em JSON**.
- **Cronômetro de descanso resiliente:** cálculo por timestamp absoluto (`endsAt - Date.now()`), imune ao bloqueio de tela do celular, com presets `45s / 60s / 90s`, ajustes `-15s / +15s`, alerta sonoro leve (Web Audio API) e feedback háptico (`@capacitor/haptics`).

---

## Rotas da Aplicação

| Rota | Tela | Descrição |
| :--- | :--- | :--- |
| `/` | `HomePage` | Busca instantânea, filtros visuais, favoritos e atalho para Plano/Treino Ativo |
| `/exercicio/:slug` | `ExerciseDetailPage` | Player iOS-first (`0.5x`), Guia Rápido de 5s e Substitutos Inteligentes |
| `/plano` | `PersonalizedPlanPage` | Wizard de 4 passos + agenda semanal + fichas sob medida por foco |
| `/treinos` | `MyWorkoutsPage` | Minhas fichas, treinos prontos, histórico de consistência e Backup JSON |
| `/treino/:workoutId/ativo` | `ActiveWorkoutPage` | Checklist ativo, séries, cargas, troca rápida de aparelho e cronômetro |

---

## Estrutura Completa do Projeto

> A árvore abaixo é mantida sincronizada automaticamente pelo script `scripts/update-readme-structure.mjs` (`npm run docs:sync`) sempre que arquivos são adicionados, removidos ou atualizados pela rotina do projeto.

<!-- AUTO-STRUCTURE:START -->
```text
DestravaFIT/
├── .agents/  # Customizações e regras do assistente no workspace
│   └── rules/  # Regras automáticas do projeto
│       └── manter-readme-atualizado.md  # Regra always-on para atualização automática do README.md
├── .github/  # Configurações GitHub
│   └── workflows/  # Rotinas de CI e build iOS (GitHub Actions)
│       ├── ci-destravafit.yml  # Rotina CI semanal e por push/PR (typecheck, lint, test, docs:check, build)
│       └── ios-capacitor-build.yml  # Workflow macOS para compilar projeto Capacitor no Xcode
├── docs/  # Documentação técnica e guias de publicação
│   ├── ARQUITETURA_E_MIDIA.md  # Detalhes da arquitetura, CDN, FFmpeg e APIs fitness
│   └── GUIA_IOS_CAPACITOR_XCODE.md  # Guia passo a passo PWA iPhone + Capacitor + Xcode + App Store
├── ios/  # Projeto nativo iOS gerado pelo Capacitor
│   ├── App/
│   │   ├── App/
│   │   │   ├── Assets.xcassets/ (7 arquivo(s): assets nativos Xcode (AppIcon e Splash))
│   │   │   ├── Base.lproj/
│   │   │   │   ├── LaunchScreen.storyboard
│   │   │   │   └── Main.storyboard
│   │   │   ├── public/ (136 arquivo(s): bundle web sincronizado pelo Capacitor)
│   │   │   ├── AppDelegate.swift
│   │   │   ├── capacitor.config.json
│   │   │   ├── config.xml
│   │   │   └── Info.plist
│   │   ├── App.xcodeproj/
│   │   │   └── project.pbxproj
│   │   ├── App.xcworkspace/
│   │   │   └── xcshareddata/
│   │   │       └── IDEWorkspaceChecks.plist
│   │   └── Podfile
│   ├── capacitor-cordova-ios-plugins/
│   │   ├── resources/
│   │   │   └── .gitkeep
│   │   ├── sources/
│   │   │   └── .gitkeep
│   │   ├── CordovaPlugins.podspec
│   │   ├── CordovaPluginsResources.podspec
│   │   └── CordovaPluginsStatic.podspec
│   └── .gitignore
├── public/  # Ativos públicos servidos estaticamente
│   ├── icons/ (4 arquivo(s): ícones PWA / Apple Touch Icon)
│   └── media/  # Mídias visuais leves dos exercícios
│       ├── thumbs/ (60 arquivo(s): thumbnails estáticas WebP)
│       └── videos/ (60 arquivo(s): vídeos MP4 H.264 em loop)
├── scripts/  # Scripts de mídia, SQL, documentação e rotina Git
│   ├── extra-40-scenes.mjs  # Cenas biomecânicas dos 40 exercícios extras (21–60)
│   ├── generate-media.mjs  # Gerador automático dos 60 MP4 H.264, 60 WebP e ícones PWA
│   ├── generate-sql-migration.mjs  # Gerador da migration SQL a partir do catálogo TypeScript
│   ├── optimize-media.ps1  # Pipeline FFmpeg para otimizar vídeos novos para 4G/iOS
│   ├── rotina-salvar-git.ps1  # Rotina de validação, atualização do README, commit e push
│   └── update-readme-structure.mjs  # Sincroniza este mapa de arquivos e métricas no README.md
├── src/  # Código-fonte TypeScript/React da aplicação
│   ├── app/  # Shell da aplicação, rotas e provedores globais
│   │   ├── providers/
│   │   │   ├── themeContext.ts  # Contexto e hook useTheme()
│   │   │   └── ThemeProvider.tsx  # Provedor tema Claro/Escuro + <meta theme-color> dinâmico
│   │   └── App.tsx  # Roteamento, ErrorBoundary, OfflineBanner e aviso 1º acesso
│   ├── data/  # Catálogo embutido (60 exercícios) e fichas prontas
│   │   ├── seedExercises.ts  # Catálogo principal (20 base + união com 40 extras = 60)
│   │   ├── seedExercisesExtra.ts  # Definição dos 40 exercícios adicionais (21–60)
│   │   └── seedWorkouts.ts  # 3 fichas prontas para iniciantes (Full Body, A e B)
│   ├── domain/  # Modelos Zod e contratos de repositório
│   │   ├── models/
│   │   │   ├── exercise.ts  # Schema Zod e tipos de Exercício, músculos, equipamentos e cautelas
│   │   │   └── workout.ts  # Schemas Zod de Fichas, Sessão Ativa, Histórico e Cronômetro
│   │   └── repositories/
│   │       ├── exerciseRepo.ts  # Repositório híbrido (Local-First + Supabase opcional)
│   │       └── workoutRepo.ts  # Persistência local e sincronização opcional de fichas
│   ├── features/  # Módulos funcionais por domínio
│   │   ├── exercises/  # Busca, filtros, cards, player iOS e substitutos
│   │   │   ├── components/
│   │   │   │   ├── ExecutionGuide.tsx  # Guia escaneável em 5s (Posição, Passos, Erros, Respiração)
│   │   │   │   ├── ExerciseCard.tsx  # Card leve com lazy thumbnail e estrela de favorito
│   │   │   │   ├── ExercisePlayer.tsx  # Player iOS-first (playsinline, 0.5x, Low Power Mode, IntersectionObserver)
│   │   │   │   ├── FilterChips.tsx  # Chips de filtro por Grupo Muscular e Equipamento
│   │   │   │   └── SearchBar.tsx  # Busca instantânea mobile (16px anti-zoom iOS)
│   │   │   ├── hooks/
│   │   │   │   └── useExerciseSearch.ts  # Motor de busca normalizada/fuzzy + filtros de nível/favoritos
│   │   │   ├── pages/
│   │   │   │   ├── ExerciseDetailPage.tsx  # Página de execução do exercício + substitutos inteligentes
│   │   │   │   └── HomePage.tsx  # Tela Inicial / Busca Rápida e atalho do Plano Personalizado
│   │   │   └── utils/
│   │   │       └── substitutes.ts  # Algoritmo de sugestão de substitutos (aparelho ocupado)
│   │   ├── onboarding/  # Aviso educativo inicial de segurança
│   │   │   ├── SafetyDisclaimerModal.tsx  # Modal educativo discreto no primeiro acesso
│   │   │   └── safetyStorage.ts  # Persistência da confirmação do aviso de segurança
│   │   ├── planner/  # Gerador de Plano Personalizado por foco
│   │   │   ├── pages/
│   │   │   │   └── PersonalizedPlanPage.tsx  # Wizard em 4 passos (/plano) e painel da agenda semanal
│   │   │   └── planGenerator.ts  # Motor gerador de Plano Personalizado por foco, dias e proteções
│   │   └── workouts/  # Montador de fichas, Modo Treino, cronômetro e store
│   │       ├── components/
│   │       │   ├── ActiveExerciseRow.tsx  # Linha do Modo Treino (séries S1..Sn, carga kg, troca rápida, check)
│   │       │   ├── RestTimerBar.tsx  # Cronômetro resiliente a bloqueio de tela (timestamp real)
│   │       │   └── WorkoutBuilderModal.tsx  # Criador/Editor de fichas A/B/C com multi-seleção
│   │       ├── pages/
│   │       │   ├── ActiveWorkoutPage.tsx  # Modo Treino ativo + Wake Lock + Bottom Sheet de execução/troca
│   │       │   └── MyWorkoutsPage.tsx  # Minhas Fichas, treinos prontos, consistência e Backup JSON
│   │       └── store/
│   │           └── useWorkoutStore.ts  # Store Zustand com persistência offline e backup/restore
│   ├── shared/  # Componentes reutilizáveis, ponte nativa e utilitários
│   │   ├── components/
│   │   │   ├── AppErrorBoundary.tsx  # Captura de erros inesperados com recuperação segura
│   │   │   ├── BottomNav.tsx  # Barra de navegação inferior com safe-area iPhone
│   │   │   ├── BottomSheet.tsx  # Bottom Sheet mobile-first alcançável com uma mão
│   │   │   ├── Button.tsx  # Botão padronizado >= 44x44px (Apple HIG) + haptics
│   │   │   ├── OfflineBanner.tsx  # Indicador discreto de modo offline na academia
│   │   │   └── PwaInstallPrompt.tsx  # Prompt de instalação PWA para iOS Safari e Android Chrome
│   │   ├── platform/
│   │   │   ├── nativeBridge.ts  # Ponte transparente Web <-> Capacitor (Haptics, StatusBar, WakeLock)
│   │   │   └── supabaseClient.ts  # Cliente Supabase lazy e resolução de URL CDN
│   │   └── utils/
│   │       ├── audioBeep.ts  # Alerta sonoro leve via Web Audio API no fim do descanso
│   │       └── textNormalize.ts  # Normalização sem acentos e distância de edição (busca fuzzy)
│   ├── styles/  # Design System mobile-first e tokens de contraste
│   │   └── index.css  # Tokens Tailwind CSS v4, alto contraste, tema escuro e safe-areas
│   ├── test/  # Suíte de testes automatizados (Vitest)
│   │   ├── appFlow.test.tsx  # Testes ponta a ponta dos fluxos principais e wizard de plano
│   │   ├── ExercisePlayer.test.tsx  # Testes do player iOS (0.5x, Low Power Mode, gif/image)
│   │   ├── exerciseSearch.test.ts  # Testes de busca popular, fuzzy e cobertura de filtros
│   │   ├── planGenerator.test.ts  # Testes dos 60 exercícios, planos por foco, substitutos e backup
│   │   ├── setup.ts  # Setup Vitest + jsdom e mocks de mídia
│   │   └── workoutStore.test.ts  # Testes de fichas, checklist e cronômetro em background
│   ├── main.tsx  # Entrada React + registro do Service Worker PWA
│   └── vite-env.d.ts  # Tipagens globais Vite/PWA e import.meta.env
├── supabase/  # Infraestrutura de banco opcional na nuvem
│   └── migrations/  # Migrations SQL com tabelas, busca trigram e RLS
│       ├── 001_initial_schema.sql  # Schema PostgreSQL/Supabase (tabelas, índices fuzzy, RLS)
│       ├── 002_seed_exercises.sql  # Seed SQL inicial (5 exercícios + ficha Adaptação Full Body)
│       └── 003_expand_40_exercises.sql  # Expansão SQL (+40 exercícios, total 60)
├── .env.example  # Modelo de variáveis de ambiente (Supabase e CDN opcionais)
├── .gitignore  # Arquivos e pastas ignorados no controle de versão
├── AGENTS.md  # Regras permanentes do projeto para manter o README atualizado
├── capacitor.config.ts  # Configuração Capacitor (appId br.com.destravafit.app, webDir: dist)
├── eslint.config.js  # Regras ESLint (TypeScript + React Hooks)
├── index.html  # HTML base com meta tags Safari/iOS PWA e safe-area
├── package-lock.json  # Trava determinística de versões npm
├── package.json  # Dependências e scripts npm do DestravaFIT
├── README.md  # Documentação viva e arquitetura completa do projeto
├── tsconfig.app.json  # Configuração TypeScript do código da aplicação (src/)
├── tsconfig.json  # Configuração raiz TypeScript
├── tsconfig.node.json  # Configuração TypeScript de scripts/config Vite/Vitest
├── vite.config.ts  # Build Vite + PWA Workbox (RangeRequestsPlugin para vídeo iOS)
└── vitest.config.ts  # Configuração de testes unitários e de integração (jsdom)
```
<!-- AUTO-STRUCTURE:END -->

---

## Stack Técnica e Arquitetura

- **Frontend:** React 19 + Vite 6 + TypeScript (`strict`) + Tailwind CSS v4 + React Router v7 + Lucide Icons.
- **Estado & Offline-First:** Zustand + `localStorage` + validação `Zod` (funciona sem internet e sem cadastro).
- **PWA:** `vite-plugin-pwa` (Workbox com `RangeRequestsPlugin` para HTTP `206 Partial Content` em vídeos MP4 no Safari iOS, precache de app shell + thumbnails e prompts para iOS Safari e Android `beforeinstallprompt`).
- **Mobile Nativo iOS:** Capacitor 7 (`br.com.destravafit.app`) com `@capacitor/haptics`, `@capacitor/status-bar` e `@capacitor/splash-screen`.
- **Backend Opcional:** Supabase (PostgreSQL + `unaccent` + `pg_trgm` + Row-Level Security), ativado preenchendo `.env` a partir de `.env.example`.

---

## Comandos Principais

```powershell
# 1. Instalar dependências
npm.cmd install

# 2. Rodar em desenvolvimento (acessível pelo celular na mesma rede Wi-Fi)
npm.cmd run dev

# 3. Validar qualidade completa (TypeScript, ESLint, Testes e sincronia do README)
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run docs:check

# 4. Atualizar automaticamente métricas e árvore de arquivos neste README.md
npm.cmd run docs:sync

# 5. Gerar/regerar mídias MP4 H.264, thumbnails WebP e ícones PWA
npm.cmd run media:generate

# 6. Build de produção PWA e sincronização com Capacitor iOS
npm.cmd run build
npm.cmd run preview
npm.cmd run build:ios

# 7. Rotina completa de salvamento no GitHub (valida, atualiza README, build:ios, commita e dá push)
npm.cmd run git:salvar
```

---

## Política de Atualização Contínua deste README

1. **Automação local (`npm run git:salvar`):** o script [rotina-salvar-git.ps1](scripts/rotina-salvar-git.ps1) executa automaticamente `npm run docs:sync` antes de todo `git commit` e `git push`, mantendo métricas e mapa de arquivos atualizados.
2. **Verificação no GitHub Actions (`npm run docs:check`):** o workflow [ci-destravafit.yml](.github/workflows/ci-destravafit.yml) falha o CI se houver arquivos novos/removidos sem sincronização deste `README.md`.
3. **Regra do Assistente (`AGENTS.md` e `.agents/rules/`):** qualquer nova tela, rota, exercício, script ou alteração arquitetural deve atualizar as seções descritivas deste documento e executar `npm run docs:sync`.

---

## Documentação Complementar

- **Arquitetura, Otimização de Mídia e APIs Fitness:** [docs/ARQUITETURA_E_MIDIA.md](docs/ARQUITETURA_E_MIDIA.md)
- **Guia PWA no iPhone + Empacotamento Capacitor / Xcode / App Store:** [docs/GUIA_IOS_CAPACITOR_XCODE.md](docs/GUIA_IOS_CAPACITOR_XCODE.md)
- **Otimizador FFmpeg para novos vídeos reais:** [scripts/optimize-media.ps1](scripts/optimize-media.ps1)
- **Migrations Supabase (PostgreSQL + RLS):** `supabase/migrations/001_initial_schema.sql`, `002_seed_exercises.sql` e `003_expand_40_exercises.sql`
