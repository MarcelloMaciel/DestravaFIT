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
| **Migrations SQL (Supabase)** | **7 arquivos** em `supabase/migrations/` |
| **Suítes de teste (Vitest)** | **9 suítes automatizadas** em `src/test/` |
| **Plataformas suportadas** | Web Mobile-First + PWA (iOS/Android) + App iOS nativo (Capacitor 7) |
<!-- AUTO-METRICS:END -->

---

## Principais Funcionalidades

### 1. Aba "Exercícios" Reorganizada, Filtros Combináveis & Navegação Fluida (`HomePage`)
- **Interface limpa e agrupamento expansível (`ExerciseGroupSection`):** organização dos **90 exercícios** sem duplicação por **Categoria** (*Empurrar*, *Puxar*, *Pernas*, *Core*) ou por **Grupo muscular** (*Peito*, *Costas*, *Ombros*, *Bíceps*, *Tríceps*, *Quadríceps*, *Posterior de coxa*, *Glúteos*, *Panturrilhas*, *Abdômen*), com controles para expandir e recolher grupos com transições suaves (`prefers-reduced-motion` respeitado).
- **Cards limpos e padronizados (`ExerciseCard`):** exibem exclusivamente as informações essenciais (**nome do exercício**, **grupo muscular principal**, **equipamento** e **nível de dificuldade**) com miniatura anatômica, destaque visual do exercício selecionado e efeito hover discreto no Desktop.
- **Sistema de filtros combináveis (`FilterChips` + `useExerciseSearch`):** pesquisa instantânea por nome/apelido combinada com filtros de **Categoria** (4), **Grupo muscular** (10), **Equipamento** (*Halteres*, *Barra*, *Máquinas*, *Cabos*, *Peso corporal*, *Outros*), **Nível** (*Iniciante*, *Intermediário*, *Avançado*) e **Favoritos**, com contador de resultados, chips de filtros ativos e botão para limpar tudo.
- **Preservação integral de estado e rolagem (`useExerciseCatalogStore`):** ao abrir uma demonstração e voltar (ou navegar para outra aba e retornar), a tela restaura exatamente a posição vertical da rolagem, os filtros selecionados, o termo pesquisado, os grupos expandidos/recolhidos e o destaque do exercício aberto.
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
- **Modo Treino ativo:** rastreador individual de séries (`S1 · S2 · S3`), memória automática de carga (`kg`), troca temporária em 1 toque quando o aparelho estiver ocupado (`"Substituído hoje"`), expansão completa do vídeo/guia em Bottom Sheet, histórico de consistência com registro detalhado de exercícios/séries/reps/cargas, **Screen Wake Lock** e **Backup/Restauração em JSON**.
- **Cronômetro de descanso resiliente:** cálculo por timestamp absoluto (`endsAt - Date.now()`), imune ao bloqueio de tela do celular, com presets `45s / 60s / 90s`, ajustes `-15s / +15s`, alerta sonoro leve (Web Audio API, sincronizado com a conta) e feedback háptico (`@capacitor/haptics`).

### 5. Autenticação Real, Múltiplas Contas Independentes e Isolamento de Dados (`/login`, `/cadastro`, `/perfil`)
- **Fluxo completo de autenticação:** telas dedicadas de **Login** (`/login`), **Cadastro** (`/cadastro` com senha forte, medidor de força, confirmação, aceite dos Termos/Privacidade e bloqueio de e-mail duplicado), **Recuperação de senha** (`/recuperar-senha` e `/redefinir-senha`) e **Perfil & Configurações** (`/perfil` com edição de nome/objetivo/nível/músculos prioritários, alteração de senha, histórico de alterações do plano, atividades recentes e logout).
- **Dois backends reais com persistência em banco de dados:**
  1. **Supabase Auth + PostgreSQL com RLS forçada (`supabase/migrations/005_user_accounts_and_rls.sql`):** ativado automaticamente ao preencher `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`, com políticas `auth.uid() = user_id` em todas as tabelas particulares (`user_profiles`, `user_plans`, `user_plan_history`, `workouts`, `workout_exercises`, `workout_sessions`, `workout_history`, `user_favorites`, `user_exercise_weights`, `user_activity_log`).
  2. **Backend próprio Node.js + SQLite (`server/`):** ativo automaticamente via middleware em `npm run dev` / `npm run preview` ou standalone em `npm run server`, com banco persistente em `data/destravafit.db`, senhas protegidas com `scrypt` + salt aleatório (`timingSafeEqual`), sessões revogáveis no banco com rotação de refresh token e validação estrita de propriedade por `user_id` (`403 Forbidden` em tentativas cruzadas entre contas).
- **Isolamento e migração segura:** rotas privadas protegidas com redirecionamento automático para `/login`, limpeza integral de memória no logout, biblioteca global de 90 exercícios preservada e **migração explícita e sem duplicações** (`LegacyMigrationBanner`) para eventuais dados locais anteriores sem proprietário.

### 6. Experiência Responsiva Independente (Desktop & iPhone / iOS)
- **Identificação automática de dispositivo (`useDeviceLayout`):** alterna dinamicamente entre **Modo Computador (`desktop`)** e **Modo iPhone/Mobile (`mobile`)** a partir da mesma base de código, reagindo em tempo real a redimensionamentos de janela, rotação retrato/paisagem e abertura do teclado virtual no iOS (`visualViewport`).
- **Modo Computador (Notebooks e Monitores Desktop `>= 1024px`):** barra lateral persistente (`DesktopSidebar`) com navegação completa, tema e conta conectada; grades proporcionais multi-coluna no Catálogo (até 3 colunas), Grupos Musculares (4 colunas), Meus Treinos (até 3 colunas), Meu Plano e Perfil (2 colunas); e workspace em 2 colunas com palco fixo no detalhe do exercício (`ExerciseDetailPage`) e cronômetro lateral no Modo Treino (`ActiveWorkoutPage`).
- **Modo iPhone / iOS (Safari, Telas Pequenas, Grandes, Retrato e Paisagem):** cabeçalho mobile compacto com **menu lateral deslizante (`MobileNavDrawer`)** exclusivo para iPhone/iOS (abre pelo botão de menu, fundo escurecido clicável, botão fechar, tecla `Escape`, fechamento automático ao navegar e destaque da aba ativa), combinado com navegação inferior fixa (`BottomNav`) que se adapta à orientação horizontal compacta e se oculta ao abrir o teclado virtual; respeito integral às áreas seguras (`env(safe-area-inset-*)` para Notch, Dynamic Island e Home Indicator); alvos de toque confortáveis (`>= 42–44px`), prevenção de zoom automático do Safari (`16px`), suporte nativo a HTTP `206 Partial Content` para vídeos MP4 no Safari iOS (`server/index.mjs`) e zero rolagem horizontal (`overflow-x: clip`).

---

## Rotas da Aplicação

| Rota | Acesso | Tela | Descrição |
| :--- | :--- | :--- | :--- |
| `/login` | Pública | `LoginPage` | Autenticação por e-mail/senha, visualização de senha e recuperação |
| `/cadastro` | Pública | `RegisterPage` | Criação de conta com senha forte e aceite de Termos/Privacidade |
| `/recuperar-senha` | Pública | `ForgotPasswordPage` | Solicitação de link/token seguro de recuperação de senha |
| `/redefinir-senha` | Pública | `ResetPasswordPage` | Definição de nova senha forte e revogação de sessões antigas |
| `/` | Privada | `HomePage` | Busca instantânea, Grupos Musculares, favoritos da conta e atalhos |
| `/exercicio/:slug` | Privada | `ExerciseDetailPage` | Player anatômico HD (`0.5x/1x/1.5x`, multi-ângulo), Guia 5s e Substitutos |
| `/plano` | Privada | `PersonalizedPlanPage` | Wizard de 4 passos + agenda semanal + plano salvo na conta |
| `/treinos` | Privada | `MyWorkoutsPage` | Minhas fichas, treinos prontos, histórico da conta e Backup JSON |
| `/treino/:workoutId/ativo` | Privada | `ActiveWorkoutPage` | Checklist ativo, séries, cargas da conta, troca rápida e cronômetro |
| `/perfil` | Privada | `ProfilePage` | Dados do perfil, edição, tema/som individuais, histórico de alterações e sair |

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
│       ├── deploy-firebase.yml  # Deploy automático em produção no Firebase Hosting com build conectado ao Supabase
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

## Hospedagem em Produção (Firebase Hosting + Supabase)

- **Frontend + PWA + Mídias (`7,2 MB`):** preparado para **Firebase Hosting (Plano Spark — \$0 sem cartão)** via [firebase.json](firebase.json) (rewrites SPA `** -> /index.html`, HTTPS automático, cabeçalhos de segurança e cache otimizado para assets/MP4/Service Worker) e deploy contínuo via [.github/workflows/deploy-firebase.yml](.github/workflows/deploy-firebase.yml).
- **Autenticação, Banco PostgreSQL e Sincronização Multi-Dispositivo:** **Supabase Free Tier** com RLS forçada (`supabase/migrations/001`–`006`), ativado pelos segredos `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no GitHub Actions.

---

## Documentação Complementar

- **Arquitetura, Otimização de Mídia e APIs Fitness:** [docs/ARQUITETURA_E_MIDIA.md](docs/ARQUITETURA_E_MIDIA.md)
- **Guia PWA no iPhone + Empacotamento Capacitor / Xcode / App Store:** [docs/GUIA_IOS_CAPACITOR_XCODE.md](docs/GUIA_IOS_CAPACITOR_XCODE.md)
- **Otimizador FFmpeg para novos vídeos reais:** [scripts/optimize-media.ps1](scripts/optimize-media.ps1)
- **Migrations Supabase (PostgreSQL + RLS):** `supabase/migrations/001_initial_schema.sql` até `006_user_workouts_production_fix.sql`
