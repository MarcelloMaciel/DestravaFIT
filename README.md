# DestravaFIT — Facilitador Visual de Treinos para Iniciantes

Aplicativo web **Mobile-First**, instalável como **PWA no iPhone/Android** e preparado para empacotamento nativo na App Store iOS via **Capacitor (Ionic)** a partir de uma base única em React + TypeScript.

O **DestravaFIT** foi projetado para eliminar a fricção de quem está começando na academia: mostra imediatamente a execução correta em vídeo curto e instruções escaneáveis em 5 segundos, permite operar com uma só mão, roda leve em 4G/5G e funciona **100% offline-first** mesmo sem internet ou conta cadastrada.

---

## Visão Geral Atual (Sincronizada Automaticamente)

<!-- AUTO-METRICS:START -->
| Métrica do Projeto | Valor Atual |
| :--- | :--- |
| **Exercícios no catálogo** | **90 exercícios** (4 categorias PUSH/PULL/LEGS/CORE, 18 músculos e 4 equipamentos) |
| **Mídias otimizadas em loop** | **90 vídeos MP4 H.264** + **90 thumbnails WebP** |
| **Migrations SQL (Supabase)** | **4 arquivos** em `supabase/migrations/` |
| **Suítes de teste (Vitest)** | **5 suítes automatizadas** em `src/test/` |
| **Plataformas suportadas** | Web Mobile-First + PWA (iOS/Android) + App iOS nativo (Capacitor 7) |
<!-- AUTO-METRICS:END -->

---

## Principais Funcionalidades

### 1. Grupos Musculares (PUSH, PULL, LEGS e CORE) & Catálogo Visual (`HomePage`)
- **Seção dedicada "Grupos Musculares"** com 4 cards funcionais (**A. Membros Superiores — Empurrar (`PUSH`)**, **B. Membros Superiores — Puxar (`PULL`)**, **C. Membros Inferiores (`LEGS`)** e **D. Core (`CORE`)**), exibindo descrição da função, lista dos músculos pertencentes (18 regiões musculares no total), explicação anatômica de cada músculo e quantidade de exercícios.
- **90 exercícios em português** (60 originais preservados + 30 novos complementares: 8 PUSH, 8 PULL, 8 LEGS com *Stiff com Barra* e 6 CORE) nos 4 equipamentos (**Peso corporal**, **Halteres**, **Máquinas** e **Barra**).
- **Busca tolerante a nomes populares e erros de digitação** (*"puxada frente"*, *"serrote"*, *"peck deck"*, *"hip thrust"*, *"agachamnto"*), combinada com filtros de **Categoria Muscular**, **Músculo Específico**, **Equipamento**, **Nível de Dificuldade** (`Iniciante`, `Intermediário`, `Avançado`) e **Favoritos**.
- **Aviso educativo discreto** no primeiro acesso informando que o aplicativo não substitui profissional de Educação Física ou médico.

### 2. Demonstrações Anatômicas HD, Player iOS-First & Ficha Completa (`ExerciseDetailPage`)
- **Motor Anatômico e Biomecânico Padronizado (90 exercícios exclusivos):** todos os **90 exercícios** (originais, extras, novos e do *Meu Plano*) contam com animações próprias em alta definição (`720×540` @ `24fps`, `4,0s`, H.264 `yuv420p` + miniaturas WebP), com proporções humanas realistas, articulações e ventres musculares esculpidos, equipamentos de academia fiéis e cinemática inversa analítica (zero deformação corporal).
- **Demonstração Completa em 5 Fases:** ciclo contínuo e fluido exibindo *1. Posição inicial* → *2. Fase concêntrica* → *3. Ponto de contração* → *4. Fase excêntrica* → *5. Repetição contínua* (inclusive em exercícios isométricos como pranchas, com entrada postural e retorno controlado).
- **Identificação Anatômica em Duas Cores + Multi-Perspectiva:** destaque cromático distinto diretamente sobre a anatomia e na legenda (**Carmim `#E11D48`** para músculo principal; **Âmbar `#F59E0B`** para auxiliares/secundários), com alternância interativa entre **Vista Lateral / Vista Frontal / Vista Posterior** e o mapa frente e costas **Região Muscular** em contração sincronizada.
- **Interface de Visualização (`ExercisePlayer`):** controles de **Pausar/Reproduzir**, **Repetir**, seletor de velocidade (**`0,5x`**, **`1x`** e **`1,5x`**), indicador vivo da fase do movimento, painel opcional de **Guias Visuais** (direção, amplitude, mãos/pés, alinhamento articular/coluna e erro comum), resiliência iOS (*Low Power Mode*, `prefers-reduced-motion`, `IntersectionObserver`) e sinalização explícita caso um exercício futuro não possua demonstração específica verificada.
- **Ficha técnica e guia escaneável:** Função e Objetivo do exercício, Séries e Repetições recomendadas, Categoria (`PUSH`/`PULL`/`LEGS`/`CORE`), Músculos principal e secundários, 1. Posição Inicial, 2. Movimento (passos numerados), 3. Erros Comuns e 4. Dica de Respiração.
- **Aparelho ocupado? Substitutos Inteligentes:** recomenda alternativas equivalentes do mesmo grupo muscular e padrão biomecânico.

### 3. Meu Plano Inteligente & Divisão Semanal (`/plano`)
- **Questionário em 4 passos rápidos** que gera automaticamente divisão semanal inteligente de **2 a 5 dias** (`Treino A` a `E`), calibrando séries, repetições, descanso, volume e cardio conforme:
  - **Objetivo:** *Hipertrofia*, *Emagrecimento*, *Ganho de Força*, *Condicionamento Físico*, *Manutenção*, além de focos especializados (*Começar do Zero & Adaptação*, *Foco Glúteos & Pernas*, *Superiores & Postura*);
  - **Divisão automática por dias:** `2x` (*Full Body Dia 1/Dia 2 sem repetição*), `3x` (*Superiores, Inferiores e Misto + Core*), `4x` (*Peito/Tríceps, Costas/Bíceps, Pernas e Ombros/Core*) e `5x` (*Peito/Tríceps, Costas/Bíceps, Pernas, Ombros/Trapézio e Complementar*);
  - **Nível** e **tempo disponível por sessão** (`30`, `45`, `60`, `75` ou `90 min`);
  - **Preferência de exercícios:** *Ambos (Máquinas e Pesos Livres)*, *Preferência por Máquinas*, *Pesos Livres (Halteres e Barras)*, *Halteres + Peso Corporal* ou *Apenas Peso Corporal*;
  - **Sistema Inteligente de Cardio:** prescrição automática ou personalizada por objetivo, tempo, recuperação de pernas e joelhos (modalidades: esteira, bicicleta, elíptico, escada, caminhada e corrida);
  - **Prioridades musculares** (seleção múltipla de músculos-alvo) e **proteção articular** (*Sem restrições*, *Proteger joelhos*, *Proteger lombar* ou *Proteger ombros*).
- **Organização semanal interativa (`PlanDayCard`):** cards expansíveis por dia da semana com divisão de tempo (musculação, cardio e total), edição direta dos exercícios do dia, substituição por alternativa compatível, regeneração de um único dia sem alterar os demais, reorganização dos dias na semana com alerta de recuperação muscular, marcação de séries/repetições realizadas e registro no **Histórico de Treinos Concluídos**.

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
│   │   │   ├── AppDelegate.swift
│   │   │   └── Info.plist
│   │   ├── App.xcodeproj/
│   │   │   └── project.pbxproj
│   │   ├── App.xcworkspace/
│   │   │   └── xcshareddata/
│   │   │       └── IDEWorkspaceChecks.plist
│   │   └── Podfile
│   └── .gitignore
├── public/  # Ativos públicos servidos estaticamente
│   ├── icons/ (4 arquivo(s): ícones PWA / Apple Touch Icon)
│   └── media/  # Mídias visuais anatômicas HD (720×540) dos 90 exercícios
│       ├── thumbs/ (90 arquivo(s): thumbnails estáticas WebP)
│       └── videos/ (90 arquivo(s): vídeos MP4 H.264 em loop)
├── scripts/  # Scripts de mídia, SQL, documentação e rotina Git
│   ├── generate-media.mjs  # Gerador automático dos 90 MP4 H.264 HD (720×540), 90 WebP e ícones PWA via motor anatômico
│   ├── generate-sql-migration.mjs  # Gerador da migration SQL a partir do catálogo TypeScript
│   ├── optimize-media.ps1  # Pipeline FFmpeg para otimizar vídeos novos para 4G/iOS
│   ├── rotina-salvar-git.ps1  # Rotina de validação, atualização do README, commit e push
│   ├── setup-local.mjs  # Diagnóstico e preparação automática do ambiente local (.env, FFmpeg, mídias e typecheck)
│   └── update-readme-structure.mjs  # Sincroniza este mapa de arquivos e métricas no README.md
├── src/  # Código-fonte TypeScript/React da aplicação
│   ├── app/  # Shell da aplicação, rotas e provedores globais
│   │   ├── providers/
│   │   │   ├── themeContext.ts  # Contexto e hook useTheme()
│   │   │   └── ThemeProvider.tsx  # Provedor tema Claro/Escuro + <meta theme-color> dinâmico
│   │   └── App.tsx  # Roteamento, ErrorBoundary, OfflineBanner e aviso 1º acesso
│   ├── data/  # Catálogo embutido (90 exercícios) e fichas prontas
│   │   ├── existingExerciseEnrichment.ts  # Enriquecimento dos 60 exercícios preservados (categoria, função e prescrição)
│   │   ├── seedExercises.ts  # Catálogo principal (20 base + 40 extras + 30 novos = 90 exercícios)
│   │   ├── seedExercisesExtra.ts  # Definição dos 40 exercícios adicionais preservados (21–60)
│   │   ├── seedExercisesNew30.ts  # Definição dos 30 novos exercícios (8 PUSH, 8 PULL, 8 LEGS, 6 CORE)
│   │   └── seedWorkouts.ts  # 3 fichas prontas para iniciantes (Full Body, A e B)
│   ├── domain/  # Modelos Zod e contratos de repositório
│   │   ├── models/
│   │   │   ├── exercise.ts  # Schema Zod, categorias PUSH/PULL/LEGS/CORE, 18 músculos e funções musculares
│   │   │   └── workout.ts  # Schemas Zod de Fichas, Sessão Ativa, Histórico e Cronômetro
│   │   └── repositories/
│   │       ├── exerciseRepo.ts  # Repositório híbrido (Local-First + Supabase opcional)
│   │       └── workoutRepo.ts  # Persistência local e sincronização opcional de fichas
│   ├── features/  # Módulos funcionais por domínio
│   │   ├── exercises/  # Busca, filtros, cards, player anatômico iOS e substitutos
│   │   │   ├── components/
│   │   │   │   ├── ExecutionGuide.tsx  # Guia escaneável com função/objetivo, séries/reps e passos
│   │   │   │   ├── ExerciseCard.tsx  # Card leve com thumbnail anatômica, categoria, dificuldade e séries/reps
│   │   │   │   ├── ExercisePlayer.tsx  # Player anatômico iOS-first (0.5x/1x/1.5x, Repetir, multi-ângulo, 5 fases, mapa muscular e fallback)
│   │   │   │   ├── FilterChips.tsx  # Filtros por Categoria Muscular, Músculo Específico, Equipamento e Nível
│   │   │   │   ├── MuscleGroupsSection.tsx  # Seção Grupos Musculares (4 cards PUSH/PULL/LEGS/CORE + funções musculares)
│   │   │   │   └── SearchBar.tsx  # Busca instantânea mobile (16px anti-zoom iOS)
│   │   │   ├── hooks/
│   │   │   │   └── useExerciseSearch.ts  # Motor de busca normalizada/fuzzy + filtros por categoria/músculo/nível
│   │   │   ├── pages/
│   │   │   │   ├── ExerciseDetailPage.tsx  # Página de execução do exercício + substitutos inteligentes
│   │   │   │   └── HomePage.tsx  # Tela Inicial com Grupos Musculares, Busca e Filtros
│   │   │   ├── utils/
│   │   │   │   └── substitutes.ts  # Algoritmo de sugestão de substitutos (aparelho ocupado)
│   │   │   └── visuals/  # Motor anatômico IK 2D e cenas multi-perspectiva dos 90 exercícios
│   │   │       ├── anatomicalEngine.ts  # Motor anatômico e biomecânico IK 2D (5 fases, destaque principal/secundário, mapa corporal)
│   │   │       ├── exerciseVisualRegistry.ts  # Registro unificado das 90 demonstrações verificadas, perspectivas e rótulos musculares
│   │   │       ├── sceneKit.ts  # Construtores de poses biomecânicas IK e equipamentos de academia padronizados
│   │   │       ├── scenesCore.ts  # Cenas anatômicas multi-perspectiva dos 14 exercícios de Core e Lombar
│   │   │       ├── scenesLegs.ts  # Cenas anatômicas multi-perspectiva dos 23 exercícios de Membros Inferiores (LEGS)
│   │   │       ├── scenesPull.ts  # Cenas anatômicas multi-perspectiva dos 26 exercícios de Puxar (PULL)
│   │   │       ├── scenesPush.ts  # Cenas anatômicas multi-perspectiva dos 27 exercícios de Empurrar (PUSH)
│   │   │       └── types.ts  # Contratos TypeScript das cenas anatômicas e guias visuais complementares
│   │   ├── onboarding/  # Aviso educativo inicial de segurança
│   │   │   ├── SafetyDisclaimerModal.tsx  # Modal educativo discreto no primeiro acesso
│   │   │   └── safetyStorage.ts  # Persistência da confirmação do aviso de segurança
│   │   ├── planner/  # Gerador de Plano Personalizado por foco
│   │   │   ├── components/
│   │   │   │   └── PlanDayCard.tsx  # Card diário expansível do Meu Plano (cardio, tempo, séries/reps, troca e regeneração)
│   │   │   ├── pages/
│   │   │   │   └── PersonalizedPlanPage.tsx  # Wizard em 4 passos (/plano), agenda reorganizável, cards diários e histórico
│   │   │   └── planGenerator.ts  # Motor gerador inteligente (2–5 dias, cardio adaptativo, prioridades e recuperação)
│   │   └── workouts/  # Montador de fichas, Modo Treino, cronômetro e store
│   │       ├── components/
│   │       │   ├── ActiveExerciseRow.tsx  # Linha do Modo Treino (séries S1..Sn, carga kg, troca rápida, check)
│   │       │   ├── RestTimerBar.tsx  # Cronômetro resiliente a bloqueio de tela (timestamp real)
│   │       │   └── WorkoutBuilderModal.tsx  # Criador/Editor de fichas A/B/C com multi-seleção
│   │       ├── pages/
│   │       │   ├── ActiveWorkoutPage.tsx  # Modo Treino ativo + Wake Lock + Bottom Sheet de execução/troca
│   │       │   └── MyWorkoutsPage.tsx  # Minhas Fichas, treinos prontos, consistência e Backup JSON
│   │       └── store/
│   │           └── useWorkoutStore.ts  # Store Zustand com plano ativo, controle de séries/reps, histórico e backup offline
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
│   │   ├── appFlow.test.tsx  # Testes ponta a ponta dos fluxos principais, grupos musculares e wizard
│   │   ├── ExercisePlayer.test.tsx  # Testes do player anatômico (0.5x/1x/1.5x, Repetir, multi-ângulo, 90 mídias exclusivas)
│   │   ├── exerciseSearch.test.ts  # Testes de busca popular, fuzzy, categorias e músculos específicos
│   │   ├── planGenerator.test.ts  # Testes dos 90 exercícios, planos por foco, substitutos e backup
│   │   ├── setup.ts  # Setup Vitest + jsdom e mocks de mídia
│   │   └── workoutStore.test.ts  # Testes de fichas, checklist e cronômetro em background
│   ├── main.tsx  # Entrada React + registro do Service Worker PWA
│   └── vite-env.d.ts  # Tipagens globais Vite/PWA e import.meta.env
├── supabase/  # Infraestrutura de banco opcional na nuvem
│   └── migrations/  # Migrations SQL com tabelas, busca trigram e RLS
│       ├── 001_initial_schema.sql  # Schema PostgreSQL/Supabase (tabelas, índices fuzzy, RLS)
│       ├── 002_seed_exercises.sql  # Seed SQL inicial (5 exercícios + ficha Adaptação Full Body)
│       ├── 003_expand_40_exercises.sql  # Expansão SQL (+40 exercícios, total 60)
│       └── 004_categories_and_30_exercises.sql  # Categorias PUSH/PULL/LEGS/CORE, músculos específicos e +30 exercícios (total 90)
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
# 1. Instalar dependências e validar/preparar ambiente local (.env, FFmpeg e mídias)
npm.cmd install
npm.cmd run setup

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
- **Migrations Supabase (PostgreSQL + RLS):** `supabase/migrations/001_initial_schema.sql`, `002_seed_exercises.sql`, `003_expand_40_exercises.sql` e `004_categories_and_30_exercises.sql`
