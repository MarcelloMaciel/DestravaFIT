import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const README_PATH = path.join(ROOT, 'README.md');
const CHECK_ONLY = process.argv.includes('--check');

const IGNORED_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  'dist-ssr',
  'coverage',
  '.vite',
  'android',
  'xcuserdata',
  'data',
]);

// Caminhos relativos ignorados no Git (.gitignore e ios/.gitignore) para manter a árvore determinística
const IGNORED_REL_PATHS = new Set([
  '.env',
  '.env.local',
  'ios/App/build',
  'ios/App/Pods',
  'ios/App/output',
  'ios/App/App/public',
  'ios/App/App/capacitor.config.json',
  'ios/App/App/config.xml',
  'ios/DerivedData',
  'ios/capacitor-cordova-ios-plugins',
]);

// Diretórios binários / gerados onde exibimos resumo de contagem em vez de listar dezenas de arquivos
const SUMMARIZED_PATHS = new Map([
  ['public/media/videos', 'vídeos MP4 H.264 em loop'],
  ['public/media/thumbs', 'thumbnails estáticas WebP'],
  ['public/icons', 'ícones PWA / Apple Touch Icon'],
  ['ios/App/App/Assets.xcassets', 'assets nativos Xcode (AppIcon e Splash)'],
]);

const FILE_NOTES = {
  '.env.example': 'Modelo de variáveis de ambiente (Supabase Auth/RLS, API própria e segredo do servidor)',
  '.gitignore': 'Arquivos e pastas ignorados no controle de versão (inclui data/ e .env)',
  'AGENTS.md': 'Regras permanentes do projeto para manter o README atualizado',
  'capacitor.config.ts': 'Configuração Capacitor (appId br.com.destravafit.app, webDir: dist)',
  'eslint.config.js': 'Regras ESLint (TypeScript + React Hooks)',
  'firebase.json': 'Configuração Firebase Hosting (plano Spark gratuito, SPA rewrites, headers HTTPS e cache PWA/MP4)',
  'index.html': 'HTML base com meta tags Safari/iOS PWA e safe-area',
  'package.json': 'Dependências e scripts npm do DestravaFIT (inclui `npm run server`)',
  'package-lock.json': 'Trava determinística de versões npm',
  'README.md': 'Documentação viva e arquitetura completa do projeto',
  'tsconfig.json': 'Configuração raiz TypeScript',
  'tsconfig.app.json': 'Configuração TypeScript do código da aplicação (src/)',
  'tsconfig.node.json': 'Configuração TypeScript de scripts/config Vite/Vitest',
  'vite.config.ts': 'Build Vite + middleware de autenticação SQLite (/api/*) + PWA Workbox',
  'vitest.config.ts': 'Configuração de testes unitários e de integração (jsdom)',
  '.github/workflows/ci-destravafit.yml': 'Rotina CI semanal e por push/PR (typecheck, lint, test, docs:check, build)',
  '.github/workflows/deploy-firebase.yml': 'Deploy automático em produção no Firebase Hosting com build conectado ao Supabase',
  '.github/workflows/ios-capacitor-build.yml': 'Workflow macOS para compilar projeto Capacitor no Xcode',
  '.agents/rules/manter-readme-atualizado.md': 'Regra always-on para atualização automática do README.md',
  'docs/ARQUITETURA_E_MIDIA.md': 'Detalhes da arquitetura, CDN, FFmpeg e APIs fitness',
  'docs/GUIA_IOS_CAPACITOR_XCODE.md': 'Guia passo a passo PWA iPhone + Capacitor + Xcode + App Store',
  'scripts/generate-media.mjs': 'Gerador automático dos 90 MP4 H.264 HD (720×540), 90 WebP e ícones PWA via motor anatômico',
  'scripts/generate-sql-migration.mjs': 'Gerador da migration SQL a partir do catálogo TypeScript',
  'scripts/optimize-media.ps1': 'Pipeline FFmpeg para otimizar vídeos novos para 4G/iOS',
  'scripts/rotina-salvar-git.ps1': 'Rotina de validação, atualização do README, commit e push',
  'scripts/setup-local.mjs': 'Diagnóstico e preparação automática do ambiente local (.env, FFmpeg, mídias e typecheck)',
  'scripts/update-readme-structure.mjs': 'Sincroniza este mapa de arquivos e métricas no README.md',
  'server/apiHandler.d.mts': 'Declarações TypeScript do middleware da API de autenticação',
  'server/apiHandler.mjs': 'Rotas REST `/api/auth/*` e `/api/me/*` com validação Zod, rotação de sessão e proteção IDOR',
  'server/database.mjs': 'Banco SQLite persistente (`node:sqlite`) com isolamento estrito por `user_id` e histórico',
  'server/index.mjs': 'Servidor HTTP standalone (`npm run server`) para API persistente, HTTP 206 MP4 e SPA',
  'server/security.mjs': 'Hash criptográfico `scrypt`, tokens HMAC-SHA256, cookies HttpOnly e validação de senha forte',
  'supabase/PRODUCTION_INSTALL.sql': 'Script SQL único e idempotente para configurar todas as tabelas e RLS no Supabase Cloud',
  'supabase/migrations/001_initial_schema.sql': 'Schema PostgreSQL/Supabase (tabelas, índices fuzzy, RLS)',
  'supabase/migrations/002_seed_exercises.sql': 'Seed SQL inicial (5 exercícios + ficha Adaptação Full Body)',
  'supabase/migrations/003_expand_40_exercises.sql': 'Expansão SQL (+40 exercícios, total 60)',
  'supabase/migrations/004_categories_and_30_exercises.sql': 'Categorias PUSH/PULL/LEGS/CORE, músculos específicos e +30 exercícios (total 90)',
  'supabase/migrations/005_user_accounts_and_rls.sql': 'Contas individuais, perfis, planos, históricos, favoritos, cargas e RLS forçada (`auth.uid()`)',
  'supabase/migrations/006_user_workouts_production_fix.sql': 'Tabela `user_workouts` com IDs textuais `(user_id, id)` e RLS forçada para produção',
  'supabase/migrations/007_security_hardening_rls.sql': 'Hardening SQL: `search_path` fixo, `REVOKE anon` (menor privilégio) e PK composta `(user_id, id)` em `workout_history`',
  'src/main.tsx': 'Entrada React + registro do Service Worker PWA',
  'src/vite-env.d.ts': 'Tipagens globais Vite/PWA e import.meta.env',
  'src/app/App.tsx': 'Roteamento público/privado, restauração de sessão real, migração legada e aviso 1º acesso',
  'src/app/providers/ThemeProvider.tsx': 'Provedor tema Claro/Escuro sincronizado individualmente por conta',
  'src/app/providers/themeContext.ts': 'Contexto e hook useTheme()',
  'src/data/existingExerciseEnrichment.ts': 'Enriquecimento dos 60 exercícios preservados (categoria, função e prescrição)',
  'src/data/seedExercises.ts': 'Catálogo principal (20 base + 40 extras + 30 novos = 90 exercícios)',
  'src/data/seedExercisesExtra.ts': 'Definição dos 40 exercícios adicionais preservados (21–60)',
  'src/data/seedExercisesNew30.ts': 'Definição dos 30 novos exercícios (8 PUSH, 8 PULL, 8 LEGS, 6 CORE)',
  'src/data/seedWorkouts.ts': '3 fichas prontas para iniciantes (Full Body, A e B)',
  'src/domain/models/exercise.ts': 'Schema Zod, categorias PUSH/PULL/LEGS/CORE, 18 músculos e funções musculares',
  'src/domain/models/user.ts': 'Schemas Zod de contas, perfis, preferências, força de senha e histórico de plano',
  'src/domain/models/workout.ts': 'Schemas Zod de Fichas, Sessão Ativa, Histórico detalhado e Cronômetro',
  'src/domain/repositories/exerciseRepo.ts': 'Repositório híbrido (Catálogo global + Supabase opcional)',
  'src/domain/repositories/workoutRepo.ts': 'Persistência autenticada de fichas por `user_id`',
  'src/features/auth/components/AuthLayout.tsx': 'Layout moderno e responsivo para telas de autenticação',
  'src/features/auth/components/LegacyMigrationBanner.tsx': 'Solicitação explícita de migração segura de dados locais anteriores',
  'src/features/auth/components/PasswordInput.tsx': 'Campo de senha com mostrar/ocultar e indicador de força em tempo real',
  'src/features/auth/components/ProtectedRoute.tsx': 'Guardas de rotas privadas (`ProtectedRoute`) e públicas (`PublicOnlyRoute`)',
  'src/features/auth/pages/ForgotPasswordPage.tsx': 'Solicitação de recuperação de senha por e-mail/token único',
  'src/features/auth/pages/LoginPage.tsx': 'Tela de login com validação, mostrar/ocultar senha e redirecionamento',
  'src/features/auth/pages/ProfilePage.tsx': 'Perfil do usuário, edição, configurações individuais, históricos e logout',
  'src/features/auth/pages/RegisterPage.tsx': 'Tela de cadastro com senha forte, aceite de termos e bloqueio de duplicidade',
  'src/features/auth/pages/ResetPasswordPage.tsx': 'Redefinição segura de senha via token/link de recuperação',
  'src/features/auth/services/authService.ts': 'Cliente unificado de Auth & Banco (Supabase Auth+RLS ou API Node+SQLite)',
  'src/features/auth/store/useAuthStore.ts': 'Store Zustand de sessão, perfil, sincronização, migração e logout limpo',
  'src/features/auth/utils/legacyLocalData.ts': 'Detector e limpeza segura de dados locais sem dono da versão pré-auth',
  'src/features/exercises/components/ExecutionGuide.tsx': 'Guia escaneável com função/objetivo, séries/reps e passos',
  'src/features/exercises/components/ExerciseCard.tsx': 'Card limpo e padronizado (nome, grupo principal, equipamento, nível) com destaque de selecionado',
  'src/features/exercises/components/ExerciseGroupSection.tsx': 'Agrupamento expansível/recolhível suave de exercícios por categoria ou grupo muscular',
  'src/features/exercises/components/ExercisePlayer.tsx': 'Player anatômico iOS-first (0.5x/1x/1.5x, Repetir, multi-ângulo, 5 fases, mapa muscular e fallback)',
  'src/features/exercises/components/FilterChips.tsx': 'Filtros combináveis (Categoria, 10 Grupos musculares, 6 Equipamentos, Nível e Favoritos)',
  'src/features/exercises/components/MuscleGroupsSection.tsx': 'Componente de referência dos grupos musculares e descrições anatômicas',
  'src/features/exercises/components/SearchBar.tsx': 'Busca instantânea mobile (16px anti-zoom iOS)',
  'src/features/exercises/hooks/useExerciseSearch.ts': 'Motor de busca normalizada/fuzzy + combinação de múltiplos filtros',
  'src/features/exercises/pages/ExerciseDetailPage.tsx': 'Página de execução do exercício com transição suave, retorno preservado e substitutos',
  'src/features/exercises/pages/HomePage.tsx': 'Aba Exercícios limpa com busca, filtros combináveis, grupos expansíveis e preservação de rolagem',
  'src/features/exercises/store/useExerciseCatalogStore.ts': 'Store persistente em memória para filtros, busca, grupos expandidos e posição de rolagem',
  'src/features/exercises/utils/catalogFacets.ts': 'Taxonomia funcional de 10 grupos musculares, 4 categorias, 6 equipamentos e 3 níveis',
  'src/features/exercises/utils/substitutes.ts': 'Algoritmo de sugestão de substitutos (aparelho ocupado)',
  'src/features/exercises/visuals/anatomicalEngine.ts': 'Motor anatômico e biomecânico IK 2D (5 fases, destaque principal/secundário, mapa corporal)',
  'src/features/exercises/visuals/exerciseVisualRegistry.ts': 'Registro unificado das 90 demonstrações verificadas, perspectivas e rótulos musculares',
  'src/features/exercises/visuals/sceneKit.ts': 'Construtores de poses biomecânicas IK e equipamentos de academia padronizados',
  'src/features/exercises/visuals/scenesCore.ts': 'Cenas anatômicas multi-perspectiva dos 14 exercícios de Core e Lombar',
  'src/features/exercises/visuals/scenesLegs.ts': 'Cenas anatômicas multi-perspectiva dos 23 exercícios de Membros Inferiores (LEGS)',
  'src/features/exercises/visuals/scenesPull.ts': 'Cenas anatômicas multi-perspectiva dos 26 exercícios de Puxar (PULL)',
  'src/features/exercises/visuals/scenesPush.ts': 'Cenas anatômicas multi-perspectiva dos 27 exercícios de Empurrar (PUSH)',
  'src/features/exercises/visuals/types.ts': 'Contratos TypeScript das cenas anatômicas e guias visuais complementares',
  'src/features/onboarding/SafetyDisclaimerModal.tsx': 'Modal educativo discreto no primeiro acesso da conta',
  'src/features/onboarding/safetyStorage.ts': 'Persistência da confirmação do aviso de segurança',
  'src/features/planner/components/PlanDayCard.tsx': 'Card diário expansível do Meu Plano (cardio, tempo, séries/reps, troca e regeneração)',
  'src/features/planner/planGenerator.ts': 'Motor gerador inteligente (2–5 dias, cardio adaptativo, prioridades e recuperação)',
  'src/features/planner/pages/PersonalizedPlanPage.tsx': 'Wizard em 4 passos (/plano), agenda reorganizável, cards diários e histórico',
  'src/features/workouts/components/ActiveExerciseRow.tsx': 'Linha do Modo Treino (séries S1..Sn, carga kg, troca rápida, check)',
  'src/features/workouts/components/RestTimerBar.tsx': 'Cronômetro resiliente a bloqueio de tela sincronizado com som da conta',
  'src/features/workouts/components/WorkoutBuilderModal.tsx': 'Criador/Editor de fichas A/B/C com multi-seleção',
  'src/features/workouts/pages/ActiveWorkoutPage.tsx': 'Modo Treino ativo + Wake Lock + Bottom Sheet de execução/troca',
  'src/features/workouts/pages/MyWorkoutsPage.tsx': 'Minhas Fichas, treinos prontos, consistência e Backup JSON',
  'src/features/workouts/store/useWorkoutStore.ts': 'Store Zustand isolada por `currentUserId` sincronizada com banco de dados',
  'src/shared/components/AppErrorBoundary.tsx': 'Captura de erros inesperados com recuperação segura',
  'src/shared/components/BottomNav.tsx': 'Barra de navegação inferior exclusiva Mobile/iPhone (safe-area, paisagem e teclado virtual)',
  'src/shared/components/BottomSheet.tsx': 'Folha inferior mobile-first no iPhone / diálogo central proporcional no Desktop',
  'src/shared/components/Button.tsx': 'Botão padronizado >= 44x44px (Apple HIG) + haptics',
  'src/shared/components/DesktopSidebar.tsx': 'Barra lateral persistente exclusiva da experiência Desktop (computadores e notebooks)',
  'src/shared/components/MobileNavDrawer.tsx': 'Cabeçalho compacto e menu lateral deslizante (Drawer Navigation) exclusivo do iPhone/iOS',
  'src/shared/components/OfflineBanner.tsx': 'Indicador discreto de modo offline na academia',
  'src/shared/components/PwaInstallPrompt.tsx': 'Prompt de instalação PWA para iOS Safari e Android Chrome',
  'src/shared/hooks/useDeviceLayout.ts': 'Detecção automática Desktop vs iPhone/iOS, orientação, Safari e teclado virtual',
  'src/shared/platform/nativeBridge.ts': 'Ponte transparente Web <-> Capacitor (Haptics, StatusBar, WakeLock)',
  'src/shared/platform/supabaseClient.ts': 'Cliente Supabase lazy e resolução de URL CDN',
  'src/shared/utils/audioBeep.ts': 'Alerta sonoro leve via Web Audio API no fim do descanso',
  'src/shared/utils/sanitize.ts': 'Sanitização defensiva de SVG e proteção contra Prototype Pollution em backups JSON',
  'src/shared/utils/textNormalize.ts': 'Normalização sem acentos e distância de edição (busca fuzzy)',
  'src/styles/index.css': 'Tokens Tailwind CSS v4, tipografia fluida, animações sutis e safe-areas iOS',
  'src/test/appFlow.test.tsx': 'Testes ponta a ponta dos fluxos principais, catálogo e wizard',
  'src/test/authAndIsolation.test.tsx': 'Testes reais (1–14) de Auth, SQLite, isolamento IDOR, reload, reset e migração',
  'src/test/exerciseCatalogUx.test.tsx': 'Testes da aba Exercícios (filtros combináveis, grupos expansíveis e preservação de rolagem)',
  'src/test/ExercisePlayer.test.tsx': 'Testes do player anatômico (0.5x/1x/1.5x, Repetir, multi-ângulo, 90 mídias exclusivas)',
  'src/test/exerciseSearch.test.ts': 'Testes de busca popular, fuzzy, categorias e músculos específicos',
  'src/test/planGenerator.test.ts': 'Testes dos 90 exercícios, planos por foco, substitutos e backup',
  'src/test/responsiveLayout.test.tsx': 'Testes responsivos (Desktop grande, notebook, iPhone pequeno/grande, Mobile Drawer, Safari/iOS e resize)',
  'src/test/securityAudit.test.ts': 'Suíte de segurança: XSS, Prototype Pollution, CORS/CSRF, Rate Limiting, SQLi, Mass Assignment e IDOR',
  'src/test/setup.ts': 'Setup Vitest + jsdom e mocks de mídia',
  'src/test/workoutStore.test.ts': 'Testes de fichas, checklist, cache por usuário e cronômetro em background',
};

const DIR_NOTES = {
  '.agents': 'Customizações e regras do assistente no workspace',
  '.agents/rules': 'Regras automáticas do projeto',
  '.github': 'Configurações GitHub',
  '.github/workflows': 'Rotinas de CI e build iOS (GitHub Actions)',
  docs: 'Documentação técnica e guias de publicação',
  ios: 'Projeto nativo iOS gerado pelo Capacitor',
  public: 'Ativos públicos servidos estaticamente',
  'public/media': 'Mídias visuais anatômicas HD (720×540) dos 90 exercícios',
  scripts: 'Scripts de mídia, SQL, documentação e rotina Git',
  server: 'Backend Node.js + SQLite persistente para autenticação e dados isolados',
  src: 'Código-fonte TypeScript/React da aplicação',
  'src/app': 'Shell da aplicação, rotas e provedores globais',
  'src/data': 'Catálogo embutido (90 exercícios) e fichas prontas',
  'src/domain': 'Modelos Zod e contratos de repositório',
  'src/features': 'Módulos funcionais por domínio',
  'src/features/auth': 'Cadastro, login, recuperação de senha, perfil, guardas e sincronização',
  'src/features/exercises': 'Busca, filtros combináveis, grupos expansíveis, player anatômico iOS e substitutos',
  'src/features/exercises/store': 'Estado persistente em memória da aba Exercícios (filtros, grupos e rolagem)',
  'src/features/exercises/visuals': 'Motor anatômico IK 2D e cenas multi-perspectiva dos 90 exercícios',
  'src/features/onboarding': 'Aviso educativo inicial de segurança',
  'src/features/planner': 'Gerador de Plano Personalizado por foco',
  'src/features/workouts': 'Montador de fichas, Modo Treino, cronômetro e store',
  'src/shared': 'Componentes reutilizáveis, hooks responsivos, ponte nativa e utilitários',
  'src/shared/hooks': 'Hooks globais de detecção de dispositivo, viewport e orientação',
  'src/styles': 'Design System responsivo Desktop/iOS, animações sutis e tokens de contraste',
  'src/test': 'Suíte de testes automatizados (Vitest)',
  supabase: 'Infraestrutura de banco PostgreSQL/Supabase com RLS',
  'supabase/migrations': 'Migrations SQL com tabelas, busca trigram e políticas RLS',
};

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function countFilesRecursive(absDir) {
  if (!fs.existsSync(absDir)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    const full = path.join(absDir, entry.name);
    if (entry.isDirectory()) {
      total += countFilesRecursive(full);
    } else {
      total += 1;
    }
  }
  return total;
}

function buildTreeLines(absDir, relDir = '', prefix = '') {
  const entries = fs
    .readdirSync(absDir, { withFileTypes: true })
    .filter((entry) => {
      const entryRelPath = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (IGNORED_REL_PATHS.has(entryRelPath)) return false;
      if (entry.isDirectory() && IGNORED_DIRS.has(entry.name)) return false;
      // Ignora arquivos temporários/sistema e variáveis locais ignoradas no .gitignore
      if (
        entry.name === 'Thumbs.db' ||
        entry.name === '.DS_Store' ||
        entry.name.endsWith('.log') ||
        (entry.name.startsWith('.env.') && entry.name.endsWith('.local'))
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name, 'en');
    });

  const lines = [];

  entries.forEach((entry, index) => {
    const isLast = index === entries.length - 1;
    const branch = isLast ? '└── ' : '├── ';
    const childPrefix = prefix + (isLast ? '    ' : '│   ');
    const relPath = relDir ? `${relDir}/${entry.name}` : entry.name;
    const absPath = path.join(absDir, entry.name);

    if (entry.isDirectory()) {
      const summaryDesc = SUMMARIZED_PATHS.get(relPath);
      if (summaryDesc) {
        const count = countFilesRecursive(absPath);
        lines.push(`${prefix}${branch}${entry.name}/ (${count} arquivo(s): ${summaryDesc})`);
        return;
      }

      const dirNote = DIR_NOTES[relPath] ? `  # ${DIR_NOTES[relPath]}` : '';
      lines.push(`${prefix}${branch}${entry.name}/${dirNote}`);
      lines.push(...buildTreeLines(absPath, relPath, childPrefix));
    } else {
      const fileNote = FILE_NOTES[relPath] ? `  # ${FILE_NOTES[relPath]}` : '';
      lines.push(`${prefix}${branch}${entry.name}${fileNote}`);
    }
  });

  return lines;
}

function countExercisesInData() {
  let count = 0;
  const mainSeed = path.join(ROOT, 'src', 'data', 'seedExercises.ts');
  const extraSeed = path.join(ROOT, 'src', 'data', 'seedExercisesExtra.ts');
  const new30Seed = path.join(ROOT, 'src', 'data', 'seedExercisesNew30.ts');

  for (const file of [mainSeed, extraSeed, new30Seed]) {
    if (!fs.existsSync(file)) continue;
    const content = fs.readFileSync(file, 'utf8');
    const matches = content.match(/slug:\s*'/g);
    if (matches) count += matches.length;
  }
  return count;
}

function generateMetricsSection() {
  const exerciseCount = countExercisesInData();
  const videoCount = countFilesRecursive(path.join(ROOT, 'public', 'media', 'videos'));
  const thumbCount = countFilesRecursive(path.join(ROOT, 'public', 'media', 'thumbs'));
  const migrationCount = countFilesRecursive(path.join(ROOT, 'supabase', 'migrations'));
  const testFileCount = countFilesRecursive(path.join(ROOT, 'src', 'test')) - 1; // exclui setup.ts

  return [
    '| Métrica do Projeto | Valor Atual |',
    '| :--- | :--- |',
    `| **Exercícios no catálogo** | **${exerciseCount} exercícios** (4 categorias PUSH/PULL/LEGS/CORE, 18 músculos e 4 equipamentos) |`,
    `| **Mídias otimizadas em loop** | **${videoCount} vídeos MP4 H.264** + **${thumbCount} thumbnails WebP** |`,
    `| **Migrations SQL (Supabase)** | **${migrationCount} arquivos** em \`supabase/migrations/\` |`,
    `| **Suítes de teste (Vitest)** | **${Math.max(1, testFileCount)} suítes automatizadas** em \`src/test/\` |`,
    `| **Plataformas suportadas** | Web Mobile-First + PWA (iOS/Android) + App iOS nativo (Capacitor 7) |`,
  ].join('\n');
}

function generateStructureSection() {
  const treeLines = buildTreeLines(ROOT);
  return ['```text', 'DestravaFIT/', ...treeLines, '```'].join('\n');
}

function replaceBlock(content, markerName, newBody) {
  const startTag = `<!-- ${markerName}:START -->`;
  const endTag = `<!-- ${markerName}:END -->`;
  const startIdx = content.indexOf(startTag);
  const endIdx = content.indexOf(endTag);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Marcadores ${startTag} / ${endTag} não encontrados em README.md.`);
  }

  const before = content.slice(0, startIdx + startTag.length);
  const after = content.slice(endIdx);
  return `${before}\n${newBody}\n${after}`;
}

function main() {
  if (!fs.existsSync(README_PATH)) {
    throw new Error('README.md não encontrado na raiz do projeto.');
  }

  const rawOriginal = fs.readFileSync(README_PATH, 'utf8');
  const eol = rawOriginal.includes('\r\n') ? '\r\n' : '\n';
  const original = rawOriginal.replace(/\r\n/g, '\n');

  let updated = replaceBlock(original, 'AUTO-METRICS', generateMetricsSection());
  updated = replaceBlock(updated, 'AUTO-STRUCTURE', generateStructureSection());

  if (CHECK_ONLY) {
    if (original !== updated) {
      console.error(
        'ERRO: README.md está desatualizado em relação à estrutura do projeto. Execute: npm run docs:sync',
      );
      process.exit(1);
    }
    console.log('OK: README.md está 100% sincronizado com a estrutura do projeto.');
    return;
  }

  if (original !== updated) {
    const outContent = eol === '\r\n' ? updated.replace(/\n/g, '\r\n') : updated;
    fs.writeFileSync(README_PATH, outContent, 'utf8');
    console.log('README.md atualizado automaticamente com a estrutura e métricas atuais.');
  } else {
    console.log('README.md já está sincronizado com a estrutura atual.');
  }
}

main();
