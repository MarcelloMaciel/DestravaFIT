<div align="center">

<img src="docs/assets/header.svg" alt="DestravaFIT" width="100%">

**Facilitador visual de treinos para iniciantes: vídeo curto, instruções escaneáveis e plano de treino com contas isoladas por usuário.**

[![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black)](https://destravafit-ffa9a.web.app)
[![Capacitor](https://img.shields.io/badge/Capacitor-119EFF?style=flat-square&logo=capacitor&logoColor=white)](https://capacitorjs.com/)
[![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
[![license](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

🌐 **Produção:** https://destravafit-ffa9a.web.app

</div>

---

## 📋 Índice

- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades](#-funcionalidades)
- [Visão Geral Atual](#-visão-geral-atual)
- [Tecnologias](#-tecnologias)
- [Arquitetura e Pastas](#-arquitetura-e-pastas)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação e Execução](#-instalação-e-execução)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Scripts Disponíveis](#-scripts-disponíveis)
- [Banco de Dados e Autenticação](#-banco-de-dados-e-autenticação)
- [Segurança](#-segurança)
- [Hospedagem](#-hospedagem)
- [Compatibilidade Desktop e iOS](#-compatibilidade-desktop-e-ios)
- [Testes](#-testes)
- [Manutenção deste README](#-manutenção-deste-readme)
- [Autor e Licença](#-autor-e-licença)

---

## 💡 Sobre o Projeto

O **DestravaFIT** elimina a fricção de quem está começando na academia: mostra a execução correta de cada exercício em vídeo curto em loop, com instruções fáceis de ler, e permite montar e acompanhar treinos. É uma aplicação **React + TypeScript** responsiva (desktop e iPhone), instalável como **PWA** e preparada para empacotamento iOS via **Capacitor**.

---

## ✨ Funcionalidades

| Área | Descrição |
|------|-----------|
| **Catálogo de exercícios** | 90 exercícios com vídeo MP4 e miniatura WebP |
| **Filtros e busca** | Grupo muscular, categoria, equipamento, nível, busca por nome, filtros combináveis, contador e botão de limpar |
| **Treinos** | Geração e gerenciamento de planos de treino por usuário |
| **Contas** | Cadastro, login e dados isolados por usuário |
| **PWA** | Instalável, com cache offline do app shell e streaming de vídeo (`206 Partial Content`) |
| **Mobile iOS** | Bottom navigation, menu lateral (drawer), áreas seguras e alvos de toque confortáveis |

---

## 📊 Visão Geral Atual

<!-- AUTO-METRICS:START -->
| Métrica do Projeto | Valor Atual |
| :--- | :--- |
| **Exercícios no catálogo** | **90 exercícios** (4 categorias PUSH/PULL/LEGS/CORE, 18 músculos e 4 equipamentos) |
| **Mídias otimizadas em loop** | **90 vídeos MP4 H.264** + **90 thumbnails WebP** |
| **Migrations SQL (Supabase)** | **7 arquivos** em `supabase/migrations/` |
| **Suítes de teste (Vitest)** | **9 suítes automatizadas** em `src/test/` |
| **Plataformas suportadas** | Web Mobile-First + PWA (iOS/Android) + App iOS nativo (Capacitor 7) |
<!-- AUTO-METRICS:END -->

---

## 🛠️ Tecnologias

| Camada | Tecnologias |
|--------|-------------|
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Zustand, Zod, Lucide React |
| **PWA** | `vite-plugin-pwa`, Workbox (`workbox-range-requests`, `workbox-window`) |
| **Mobile nativo** | Capacitor 7 (`@capacitor/ios`, `haptics`, `status-bar`, `splash-screen`) — `appId: br.com.destravafit.app` |
| **Backend cloud** | Supabase (Auth + PostgreSQL com RLS) via `@supabase/supabase-js` |
| **Backend local** | Node.js (≥ 22.5, `node:sqlite`) + SQLite em `server/` |
| **Testes** | Vitest, Testing Library, jsdom |
| **Hospedagem / CI** | Firebase Hosting (Spark), GitHub Actions |

---

## 🗂️ Arquitetura e Pastas

Principais diretórios: `src/` (aplicação React), `server/` (API Node + SQLite local), `supabase/` (migrations e `PRODUCTION_INSTALL.sql`), `public/` (mídias e ícones PWA), `scripts/`, `docs/`, `ios/` e `.github/workflows/`. A árvore completa é gerada automaticamente:

<!-- AUTO-STRUCTURE:START -->
```text
DestravaFIT/
├── .agents/  # Customizações e regras do assistente no workspace
│   └── rules/  # Regras automáticas do projeto
│       └── manter-readme-atualizado.md  # Regra always-on para atualização automática do README.md
├── .github/  # Configurações GitHub
│   └── workflows/  # Rotinas de CI e build iOS (GitHub Actions)
│       ├── ci-destravafit.yml  # Rotina CI semanal e por push/PR (typecheck, lint, test, docs:check, build)
│       ├── deploy-firebase.yml  # Deploy automático em produção no Firebase Hosting com build conectado ao Supabase
│       └── ios-capacitor-build.yml  # Workflow macOS para compilar projeto Capacitor no Xcode
├── docs/  # Documentação técnica e guias de publicação
│   ├── assets/
│   │   └── header.svg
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
├── server/  # Backend Node.js + SQLite persistente para autenticação e dados isolados
│   ├── apiHandler.d.mts  # Declarações TypeScript do middleware da API de autenticação
│   ├── apiHandler.mjs  # Rotas REST `/api/auth/*` e `/api/me/*` com validação Zod, rotação de sessão e proteção IDOR
│   ├── database.mjs  # Banco SQLite persistente (`node:sqlite`) com isolamento estrito por `user_id` e histórico
│   ├── index.mjs  # Servidor HTTP standalone (`npm run server`) para API persistente, HTTP 206 MP4 e SPA
│   └── security.mjs  # Hash criptográfico `scrypt`, tokens HMAC-SHA256, cookies HttpOnly e validação de senha forte
├── src/  # Código-fonte TypeScript/React da aplicação
│   ├── app/  # Shell da aplicação, rotas e provedores globais
│   │   ├── providers/
│   │   │   ├── themeContext.ts  # Contexto e hook useTheme()
│   │   │   └── ThemeProvider.tsx  # Provedor tema Claro/Escuro sincronizado individualmente por conta
│   │   └── App.tsx  # Roteamento público/privado, restauração de sessão real, migração legada e aviso 1º acesso
│   ├── domain/  # Modelos Zod e contratos de repositório
│   │   ├── models/
│   │   │   ├── exercise.ts  # Schema Zod, categorias PUSH/PULL/LEGS/CORE, 18 músculos e funções musculares
│   │   │   ├── user.ts  # Schemas Zod de contas, perfis, preferências, força de senha e histórico de plano
│   │   │   └── workout.ts  # Schemas Zod de Fichas, Sessão Ativa, Histórico detalhado e Cronômetro
│   │   └── repositories/
│   │       ├── exerciseRepo.ts  # Repositório híbrido (Catálogo global + Supabase opcional)
│   │       └── workoutRepo.ts  # Persistência autenticada de fichas por `user_id`
│   ├── features/  # Módulos funcionais por domínio
│   │   ├── auth/  # Cadastro, login, recuperação de senha, perfil, guardas e sincronização
│   │   │   ├── components/
│   │   │   │   ├── AuthLayout.tsx  # Layout moderno e responsivo para telas de autenticação
│   │   │   │   ├── LegacyMigrationBanner.tsx  # Solicitação explícita de migração segura de dados locais anteriores
│   │   │   │   ├── PasswordInput.tsx  # Campo de senha com mostrar/ocultar e indicador de força em tempo real
│   │   │   │   └── ProtectedRoute.tsx  # Guardas de rotas privadas (`ProtectedRoute`) e públicas (`PublicOnlyRoute`)
│   │   │   ├── pages/
│   │   │   │   ├── ForgotPasswordPage.tsx  # Solicitação de recuperação de senha por e-mail/token único
│   │   │   │   ├── LoginPage.tsx  # Tela de login com validação, mostrar/ocultar senha e redirecionamento
│   │   │   │   ├── ProfilePage.tsx  # Perfil do usuário, edição, configurações individuais, históricos e logout
│   │   │   │   ├── RegisterPage.tsx  # Tela de cadastro com senha forte, aceite de termos e bloqueio de duplicidade
│   │   │   │   └── ResetPasswordPage.tsx  # Redefinição segura de senha via token/link de recuperação
│   │   │   ├── services/
│   │   │   │   └── authService.ts  # Cliente unificado de Auth & Banco (Supabase Auth+RLS ou API Node+SQLite)
│   │   │   ├── store/
│   │   │   │   └── useAuthStore.ts  # Store Zustand de sessão, perfil, sincronização, migração e logout limpo
│   │   │   └── utils/
│   │   │       └── legacyLocalData.ts  # Detector e limpeza segura de dados locais sem dono da versão pré-auth
│   │   ├── exercises/  # Busca, filtros combináveis, grupos expansíveis, player anatômico iOS e substitutos
│   │   │   ├── components/
│   │   │   │   ├── ExecutionGuide.tsx  # Guia escaneável com função/objetivo, séries/reps e passos
│   │   │   │   ├── ExerciseCard.tsx  # Card limpo e padronizado (nome, grupo principal, equipamento, nível) com destaque de selecionado
│   │   │   │   ├── ExerciseGroupSection.tsx  # Agrupamento expansível/recolhível suave de exercícios por categoria ou grupo muscular
│   │   │   │   ├── ExercisePlayer.tsx  # Player anatômico iOS-first (0.5x/1x/1.5x, Repetir, multi-ângulo, 5 fases, mapa muscular e fallback)
│   │   │   │   ├── FilterChips.tsx  # Filtros combináveis (Categoria, 10 Grupos musculares, 6 Equipamentos, Nível e Favoritos)
│   │   │   │   ├── MuscleGroupsSection.tsx  # Componente de referência dos grupos musculares e descrições anatômicas
│   │   │   │   └── SearchBar.tsx  # Busca instantânea mobile (16px anti-zoom iOS)
│   │   │   ├── hooks/
│   │   │   │   └── useExerciseSearch.ts  # Motor de busca normalizada/fuzzy + combinação de múltiplos filtros
│   │   │   ├── pages/
│   │   │   │   ├── ExerciseDetailPage.tsx  # Página de execução do exercício com transição suave, retorno preservado e substitutos
│   │   │   │   └── HomePage.tsx  # Aba Exercícios limpa com busca, filtros combináveis, grupos expansíveis e preservação de rolagem
│   │   │   ├── store/  # Estado persistente em memória da aba Exercícios (filtros, grupos e rolagem)
│   │   │   │   └── useExerciseCatalogStore.ts  # Store persistente em memória para filtros, busca, grupos expandidos e posição de rolagem
│   │   │   ├── utils/
│   │   │   │   ├── catalogFacets.ts  # Taxonomia funcional de 10 grupos musculares, 4 categorias, 6 equipamentos e 3 níveis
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
│   │   │   ├── SafetyDisclaimerModal.tsx  # Modal educativo discreto no primeiro acesso da conta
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
│   │       │   ├── RestTimerBar.tsx  # Cronômetro resiliente a bloqueio de tela sincronizado com som da conta
│   │       │   └── WorkoutBuilderModal.tsx  # Criador/Editor de fichas A/B/C com multi-seleção
│   │       ├── pages/
│   │       │   ├── ActiveWorkoutPage.tsx  # Modo Treino ativo + Wake Lock + Bottom Sheet de execução/troca
│   │       │   └── MyWorkoutsPage.tsx  # Minhas Fichas, treinos prontos, consistência e Backup JSON
│   │       └── store/
│   │           └── useWorkoutStore.ts  # Store Zustand isolada por `currentUserId` sincronizada com banco de dados
│   ├── shared/  # Componentes reutilizáveis, hooks responsivos, ponte nativa e utilitários
│   │   ├── components/
│   │   │   ├── AppErrorBoundary.tsx  # Captura de erros inesperados com recuperação segura
│   │   │   ├── BottomNav.tsx  # Barra de navegação inferior exclusiva Mobile/iPhone (safe-area, paisagem e teclado virtual)
│   │   │   ├── BottomSheet.tsx  # Folha inferior mobile-first no iPhone / diálogo central proporcional no Desktop
│   │   │   ├── Button.tsx  # Botão padronizado >= 44x44px (Apple HIG) + haptics
│   │   │   ├── DesktopSidebar.tsx  # Barra lateral persistente exclusiva da experiência Desktop (computadores e notebooks)
│   │   │   ├── MobileNavDrawer.tsx  # Cabeçalho compacto e menu lateral deslizante (Drawer Navigation) exclusivo do iPhone/iOS
│   │   │   ├── OfflineBanner.tsx  # Indicador discreto de modo offline na academia
│   │   │   └── PwaInstallPrompt.tsx  # Prompt de instalação PWA para iOS Safari e Android Chrome
│   │   ├── hooks/  # Hooks globais de detecção de dispositivo, viewport e orientação
│   │   │   └── useDeviceLayout.ts  # Detecção automática Desktop vs iPhone/iOS, orientação, Safari e teclado virtual
│   │   ├── platform/
│   │   │   ├── nativeBridge.ts  # Ponte transparente Web <-> Capacitor (Haptics, StatusBar, WakeLock)
│   │   │   └── supabaseClient.ts  # Cliente Supabase lazy e resolução de URL CDN
│   │   └── utils/
│   │       ├── audioBeep.ts  # Alerta sonoro leve via Web Audio API no fim do descanso
│   │       ├── sanitize.ts  # Sanitização defensiva de SVG e proteção contra Prototype Pollution em backups JSON
│   │       └── textNormalize.ts  # Normalização sem acentos e distância de edição (busca fuzzy)
│   ├── styles/  # Design System responsivo Desktop/iOS, animações sutis e tokens de contraste
│   │   └── index.css  # Tokens Tailwind CSS v4, tipografia fluida, animações sutis e safe-areas iOS
│   ├── test/  # Suíte de testes automatizados (Vitest)
│   │   ├── appFlow.test.tsx  # Testes ponta a ponta dos fluxos principais, catálogo e wizard
│   │   ├── authAndIsolation.test.tsx  # Testes reais (1–14) de Auth, SQLite, isolamento IDOR, reload, reset e migração
│   │   ├── exerciseCatalogUx.test.tsx  # Testes da aba Exercícios (filtros combináveis, grupos expansíveis e preservação de rolagem)
│   │   ├── ExercisePlayer.test.tsx  # Testes do player anatômico (0.5x/1x/1.5x, Repetir, multi-ângulo, 90 mídias exclusivas)
│   │   ├── exerciseSearch.test.ts  # Testes de busca popular, fuzzy, categorias e músculos específicos
│   │   ├── planGenerator.test.ts  # Testes dos 90 exercícios, planos por foco, substitutos e backup
│   │   ├── responsiveLayout.test.tsx  # Testes responsivos (Desktop grande, notebook, iPhone pequeno/grande, Mobile Drawer, Safari/iOS e resize)
│   │   ├── securityAudit.test.ts  # Suíte de segurança: XSS, Prototype Pollution, CORS/CSRF, Rate Limiting, SQLi, Mass Assignment e IDOR
│   │   ├── setup.ts  # Setup Vitest + jsdom e mocks de mídia
│   │   └── workoutStore.test.ts  # Testes de fichas, checklist, cache por usuário e cronômetro em background
│   ├── main.tsx  # Entrada React + registro do Service Worker PWA
│   └── vite-env.d.ts  # Tipagens globais Vite/PWA e import.meta.env
├── supabase/  # Infraestrutura de banco PostgreSQL/Supabase com RLS
│   ├── migrations/  # Migrations SQL com tabelas, busca trigram e políticas RLS
│   │   ├── 001_initial_schema.sql  # Schema PostgreSQL/Supabase (tabelas, índices fuzzy, RLS)
│   │   ├── 002_seed_exercises.sql  # Seed SQL inicial (5 exercícios + ficha Adaptação Full Body)
│   │   ├── 003_expand_40_exercises.sql  # Expansão SQL (+40 exercícios, total 60)
│   │   ├── 004_categories_and_30_exercises.sql  # Categorias PUSH/PULL/LEGS/CORE, músculos específicos e +30 exercícios (total 90)
│   │   ├── 005_user_accounts_and_rls.sql  # Contas individuais, perfis, planos, históricos, favoritos, cargas e RLS forçada (`auth.uid()`)
│   │   ├── 006_user_workouts_production_fix.sql  # Tabela `user_workouts` com IDs textuais `(user_id, id)` e RLS forçada para produção
│   │   └── 007_security_hardening_rls.sql  # Hardening SQL: `search_path` fixo, `REVOKE anon` (menor privilégio) e PK composta `(user_id, id)` em `workout_history`
│   └── PRODUCTION_INSTALL.sql  # Script SQL único e idempotente para configurar todas as tabelas e RLS no Supabase Cloud
├── .env.example  # Modelo de variáveis de ambiente (Supabase Auth/RLS, API própria e segredo do servidor)
├── .gitignore  # Arquivos e pastas ignorados no controle de versão (inclui data/ e .env)
├── AGENTS.md  # Regras permanentes do projeto para manter o README atualizado
├── capacitor.config.ts  # Configuração Capacitor (appId br.com.destravafit.app, webDir: dist)
├── eslint.config.js  # Regras ESLint (TypeScript + React Hooks)
├── firebase.json  # Configuração Firebase Hosting (plano Spark gratuito, SPA rewrites, headers HTTPS e cache PWA/MP4)
├── index.html  # HTML base com meta tags Safari/iOS PWA e safe-area
├── LICENSE
├── package-lock.json  # Trava determinística de versões npm
├── package.json  # Dependências e scripts npm do DestravaFIT (inclui `npm run server`)
├── README.md  # Documentação viva e arquitetura completa do projeto
├── tsconfig.app.json  # Configuração TypeScript do código da aplicação (src/)
├── tsconfig.json  # Configuração raiz TypeScript
├── tsconfig.node.json  # Configuração TypeScript de scripts/config Vite/Vitest
├── vite.config.ts  # Build Vite + middleware de autenticação SQLite (/api/*) + PWA Workbox
└── vitest.config.ts  # Configuração de testes unitários e de integração (jsdom)
```
<!-- AUTO-STRUCTURE:END -->

---

## ✅ Pré-requisitos

- **Node.js ≥ 22.5** (necessário para o backend local com `node:sqlite`) e npm.
- Opcional: projeto **Supabase** (modo cloud), **FFmpeg** (regerar mídias), **Xcode** (build iOS).

---

## 🚀 Instalação e Execução

```bash
git clone https://github.com/MarcelloMaciel/DestravaFIT.git
cd DestravaFIT
npm install
npm run setup     # prepara .env, verifica FFmpeg e mídias
npm run dev       # desenvolvimento (porta padrão do Vite)
```

Build de produção: `npm run build` e `npm run preview`. Guias: [docs/ARQUITETURA_E_MIDIA.md](docs/ARQUITETURA_E_MIDIA.md) e [docs/GUIA_IOS_CAPACITOR_XCODE.md](docs/GUIA_IOS_CAPACITOR_XCODE.md).

---

## 🔑 Variáveis de Ambiente

Copie `.env.example` para `.env`. Nunca versione valores reais.

| Variável | Descrição |
|----------|-----------|
| `VITE_SUPABASE_URL` | URL do projeto Supabase (modo cloud) |
| `VITE_SUPABASE_ANON_KEY` | Chave pública `anon` do Supabase |
| `VITE_API_BASE_URL` | URL da API própria, se o frontend for hospedado separado (opcional) |
| `VITE_MEDIA_CDN_URL` | CDN de mídia (opcional; vazio usa `/media`) |
| `AUTH_SESSION_SECRET` | Segredo do servidor Node (≥ 32 caracteres, **sem** prefixo `VITE_`) |
| `CORS_ALLOWED_ORIGINS` | Origens HTTPS permitidas no CORS do servidor Node (separadas por vírgula) |

Com as chaves Supabase vazias, o app usa o backend Node + SQLite local.

---

## 📜 Scripts Disponíveis

| Script | Função |
|--------|--------|
| `npm run setup` | Prepara ambiente local |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run server` | Backend Node + SQLite |
| `npm run build` / `preview` | Build e preview de produção |
| `npm run typecheck` / `lint` | TypeScript e ESLint |
| `npm test` / `test:watch` | Testes Vitest |
| `npm run media:generate` | Gera vídeos, miniaturas e ícones |
| `npm run docs:sync` / `docs:check` | Atualiza / verifica métricas e árvore do README |
| `npm run cap:sync` / `build:ios` | Sincroniza Capacitor / build iOS |
| `npm run git:salvar` | Rotina PowerShell de validação, commit e push |

---

## 🗄️ Banco de Dados e Autenticação

- **Cloud (produção):** Supabase Auth + PostgreSQL. Migrations em `supabase/migrations/` (001–007); instalação em um passo via `supabase/PRODUCTION_INSTALL.sql`.
- **Local:** Node.js + SQLite (`server/`), senhas com `scrypt` e sessões assinadas (HMAC-SHA256) em cookie HttpOnly.

---

## 🔒 Segurança

- **RLS forçada** no PostgreSQL (`auth.uid() = user_id`) e `REVOKE ALL` para `anon`: cada usuário acessa apenas seus dados.
- **Cabeçalhos HTTP** com `Content-Security-Policy` estrita (`firebase.json` e `server/index.mjs`).
- **Servidor Node:** rate limiting (`429` + `Retry-After`), CORS restrito, proteção CSRF por Origin, validação com Zod, proteção contra prototype pollution e mass assignment, limite de 2 MB na importação de backup.
- Chaves privadas nunca usam prefixo `VITE_`. `npm audit` sem vulnerabilidades na última auditoria.
- Testes em `src/test/securityAudit.test.ts` e `authAndIsolation.test.ts`.

---

## ☁️ Hospedagem

- **Frontend + PWA + mídias:** Firebase Hosting (plano Spark) — https://destravafit-ffa9a.web.app — configurado em [firebase.json](firebase.json), com deploy automático via [.github/workflows/deploy-firebase.yml](.github/workflows/deploy-firebase.yml).
- **Auth e banco:** Supabase, configurado pelos segredos `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no GitHub Actions.

---

## 📱 Compatibilidade Desktop e iOS

- **Desktop:** layout com barra lateral e grid de cards.
- **iPhone/iOS (Safari):** bottom navigation, drawer, `safe-area-inset`, retrato e paisagem, campos sem zoom indevido, vídeos com `206 Partial Content`, instalável na Tela de Início (PWA) ou como app nativo via Capacitor.

---

## 🧪 Testes

```bash
npm run typecheck && npm run lint && npm test && npm run docs:check
```

Suítes Vitest em `src/test/`: fluxo do app, autenticação e isolamento, catálogo, player, busca, gerador de plano, layout responsivo, auditoria de segurança e store de treinos. O CI roda em [.github/workflows/ci-destravafit.yml](.github/workflows/ci-destravafit.yml).

---

## 🔄 Manutenção deste README

As seções `AUTO-METRICS` e `AUTO-STRUCTURE` são geradas por `scripts/update-readme-structure.mjs` (`npm run docs:sync`) e verificadas no CI (`npm run docs:check`). Não edite o conteúdo entre os marcadores.

---

## 👤 Autor e Licença

- **Autor:** Marcello ([@MarcelloMaciel](https://github.com/MarcelloMaciel)), conforme histórico do repositório.
- **Licença:** [MIT](LICENSE).
