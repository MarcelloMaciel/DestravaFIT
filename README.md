# Academia Blindão — Facilitador Visual de Treinos para Iniciantes

Aplicativo web **Mobile-First**, instalável como **PWA no iPhone** e preparado para empacotamento nativo iOS via **Capacitor (Ionic)**, projetado para reduzir toda fricção de iniciantes na academia.

## Principais Recursos
- **Busca Instantânea Tolerante:** encontra exercícios por nome oficial, apelidos populares (*"puxada frente"*, *"serrote"*, *"agachamento"*), grupo muscular e pequenos erros de digitação.
- **Filtros Visuais Rápidos:** 6 Grupos Musculares (Peito, Costas, Pernas, Ombros, Braços, Abdômen) × 4 Equipamentos (Peso corporal, Halteres, Máquinas, Barra).
- **Player Visual iOS-First (*Above the Fold*):** `<video autoplay loop muted playsinline>` com **Play/Pause**, **Câmera Lenta (`0.5x`)**, fallback automático para o **Modo Pouca Energia do iOS**, pausa automática fora da tela e suporte aos 3 modos (`video | gif | image`).
- **Guia Escaneável em 5 Segundos:** Posição Inicial, Movimento (3–4 passos), Erros Comuns e Respiração.
- **Montador de Fichas e Modo Treino:** 3 treinos prontos para iniciantes (*Adaptação Full Body*, *Treino A*, *Treino B*), criação/edição de fichas personalizadas com reordenação ergonômica (↑/↓), checklist ativo com expansão da execução em 1 toque e **Cronômetro de Descanso resiliente** (baseado em timestamp real, imune a bloqueio de tela).
- **Alto Contraste, Modo Escuro e Acessibilidade:** áreas de toque ≥ 44×44px (Apple HIG), respeito a *safe areas* do iPhone e aviso educativo discreto no 1º acesso.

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

# Sincronizar build com Capacitor iOS
npm.cmd run build:ios
```

## Estrutura e Documentação
- **Banco de Dados (Supabase/PostgreSQL + RLS):** `supabase/migrations/001_initial_schema.sql` e `supabase/migrations/002_seed_exercises.sql`
- **Arquitetura, APIs e Otimização de Mídia:** `docs/ARQUITETURA_E_MIDIA.md`
- **Guia PWA iPhone + Capacitor/Xcode/App Store:** `docs/GUIA_IOS_CAPACITOR_XCODE.md`
- **Otimizador FFmpeg para novos vídeos:** `scripts/optimize-media.ps1`
