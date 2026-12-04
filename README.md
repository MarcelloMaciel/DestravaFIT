# DestravaFIT — Facilitador Visual de Treinos para Iniciantes

Aplicativo web **Mobile-First**, instalável como **PWA no iPhone** e preparado para empacotamento nativo iOS via **Capacitor (Ionic)**, projetado para reduzir toda fricção de iniciantes na academia.

## Principais Recursos
- **Catálogo com 60 Exercícios Visuais:** 60 movimentos essenciais em PT-BR cobrindo os 6 grupos musculares e 4 tipos de equipamento, cada um com vídeo MP4 H.264 ultraleve (16–32 KB) e thumbnail WebP (3–5 KB).
- **Plano Personalizado por Foco ("Meu Plano"):** questionário rápido de 4 passos que monta automaticamente a divisão semanal (2x a 5x), fichas A/B/C/D/E, séries, repetições e descansos conforme objetivo (Adaptação, Emagrecimento, Hipertrofia, Glúteos & Pernas, Superiores & Postura, Força), nível, equipamentos disponíveis, tempo por sessão e proteção articular (joelhos, lombar ou ombros).
- **Busca Instantânea Tolerante + Favoritos:** encontra exercícios por nome oficial, apelidos populares (*"puxada frente"*, *"serrote"*, *"peck deck"*, *"hip thrust"*), filtro por Grupo Muscular, Equipamento, Nível e Favoritos.
- **Player Visual iOS-First (*Above the Fold*):** `<video autoplay loop muted playsinline>` (com `defaultMuted` + `muted` attribute para iOS 13–18), **Play/Pause**, **Câmera Lenta (`0.5x`)**, respeito a `prefers-reduced-motion`, fallback automático para o **Modo Pouca Energia do iOS**, pausa/retomada automática fora da viewport e suporte aos 3 modos (`video | gif | image`).
- **Aparelho Ocupado? Substitutos Inteligentes:** sugere instantaneamente exercícios equivalentes do mesmo grupo muscular e padrão de movimento tanto na página de Execução quanto para troca temporária dentro do Modo Treino.
- **Montador de Fichas, Modo Treino, Cargas e Histórico:** 3 fichas prontas para iniciantes, montador personalizado A/B/C com multi-seleção e reordenação ergonômica (↑/↓), checklist ativo com memória de carga (`kg`), rastreador de séries (`S1 · S2 · S3`), histórico de consistência, **Backup/Restauração JSON** e **Cronômetro de Descanso resiliente** (baseado em timestamp real, imune a bloqueio de tela).
- **Compatibilidade e Resiliência:** `AppErrorBoundary`, banner de modo offline, re-aquisição automática de Screen Wake Lock, sincronização dinâmica de `<meta name="theme-color">`, prompt de instalação PWA para **iOS Safari** e **Android (`beforeinstallprompt`)**, áreas de toque ≥ 44×44px (Apple HIG) e aviso educativo no 1º acesso.

## Comandos Úteis
```powershell
# Instalar dependências
npm.cmd install

# Rodar em desenvolvimento (acessível na rede local para testar no celular)
npm.cmd run dev

# Gerar mídias MP4 otimizadas, thumbnails WebP e ícones PWA
npm.cmd run media:generate

# Validar tipagem, lint e testes automatizados
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test

# Build de produção (PWA + assets estáticos para Capacitor)
npm.cmd run build
npm.cmd run preview

# Rodar rotina de validação + commit + push para o GitHub (origin main)
npm.cmd run git:salvar

# Sincronizar build com Capacitor iOS
npm.cmd run build:ios
```

## Estrutura e Documentação
- **Banco de Dados (Supabase/PostgreSQL + RLS):** `supabase/migrations/001_initial_schema.sql`, `002_seed_exercises.sql` e `003_expand_40_exercises.sql` (60 exercícios completos)
- **Arquitetura, APIs e Otimização de Mídia:** `docs/ARQUITETURA_E_MIDIA.md`
- **Guia PWA iPhone + Capacitor/Xcode/App Store:** `docs/GUIA_IOS_CAPACITOR_XCODE.md`
- **Otimizador FFmpeg para novos vídeos:** `scripts/optimize-media.ps1`
