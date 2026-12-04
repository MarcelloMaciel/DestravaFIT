# Arquitetura, Modelo de Dados e Estratégia de Mídia — Academia Blindão

## 1. Stack Consolidada (Base Única Web + PWA + iOS)
- **Frontend:** React 19 + Vite + TypeScript (strict) + Tailwind CSS v4 (Mobile-First).
- **Roteamento:** React Router v7 (SPA estática — 100% compatível com Capacitor `WKWebView`, sem dependências de SSR em servidor).
- **Estado & Offline-First:** Zustand + `localStorage` para persistência imediata de fichas, progresso do treino ativo e cronômetro de descanso baseado em timestamp absoluto.
- **Backend Opcional:** Supabase (PostgreSQL + `unaccent` + `pg_trgm` + Row-Level Security). O app funciona sem login nem chaves preenchidas; ao definir `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no `.env`, a sincronização em nuvem é ativada transparentemente.
- **PWA + iOS:** `vite-plugin-pwa` (Workbox com `rangeRequests: true` para vídeos MP4 no Safari iOS) + Capacitor 7 (`@capacitor/ios`, `@capacitor/haptics`, `@capacitor/status-bar`, `@capacitor/splash-screen`).

---

## 2. Estratégia de Conteúdo Visual (Mídia dos Exercícios)

O modelo `Exercise` (`src/domain/models/exercise.ts` e `supabase/migrations/001_initial_schema.sql`) suporta três cenários sem refatoração:
- `mediaUrl`: URL do vídeo curto MP4 (preferencial) ou GIF.
- `thumbnailUrl`: imagem estática leve WebP usada como `poster` e na listagem (carregamento instantâneo).
- `mediaType`: `'video' | 'gif' | 'image'`.
- `fallbackPrompt`: prompt padronizado em inglês técnico descrevendo enquadramento, iluminação neutra, anatomia e músculo destacado para gerar/substituir mídias futuramente via pipelines de vídeo/imagem com IA (ex.: Runway, Kling, Veo, Midjourney).

### Por que MP4 H.264 curto é superior ao GIF em 4G/5G e iOS?
| Critério | GIF Tradicional | MP4 H.264 (`yuv420p`, sem áudio) |
| :--- | :--- | :--- |
| Peso médio (3–4s, 480px) | 2,5 MB – 6 MB | **20 KB – 350 KB** (até 90% menor) |
| Câmera Lenta (`0.5x`) | Não suportado nativamente | Nativo (`video.playbackRate = 0.5`) |
| Pausa exata no quadro | Não nativo | Instantâneo (`video.pause()`) |
| Reprodução inline no Safari iOS | Sim | Sim com `autoplay loop muted playsinline` |

### Otimização de Dados Móveis Aplicada no Projeto
1. **Listas (Home e Modo Treino):** carregam apenas `thumbnailUrl` (WebP de 3–15 KB) com `loading="lazy"`.
2. **Player sob demanda:** o MP4 só é carregado ao abrir o exercício ou expandir no Modo Treino, com `preload="metadata"`.
3. **Pausa automática fora da tela:** `IntersectionObserver` pausa o vídeo se o usuário rolar para ler o guia ou trocar de aba.
4. **Cache Offline no iOS Safari:** Workbox utiliza `CacheFirst` com `rangeRequests: true` (HTTP `206 Partial Content`, exigência do Safari para `<video>` em cache).
5. **Script de Otimização Própria:** sempre que gravar ou adquirir vídeos reais, converta com:
   ```powershell
   .\scripts\optimize-media.ps1 -InputFile .\meus-videos\agachamento.mov -Slug agachamento-livre
   ```

---

## 3. Recomendação Prática: APIs Fitness vs. Armazenamento Próprio

| Estratégia | Quando usar | Prós | Pontos de atenção |
| :--- | :--- | :--- | :--- |
| **Storage Próprio + CDN (Cloudflare R2 ou Supabase Storage)** *(Recomendado em produção)* | App público / App Store | Zero rate-limit, custo zero de egress no Cloudflare R2, vídeos padronizados < 350 KB e 100% em PT-BR | Exige curadoria/upload inicial dos vídeos (automatizado por `scripts/optimize-media.ps1`) |
| **APIs de Catálogo (wger Open Source / ExerciseDB)** | Validação rápida ou expansão de catálogo | Centenas de exercícios disponíveis rápido | Muitas mídias são GIFs pesados (3+ MB) em inglês; recomenda-se **ingerir/converter para MP4 próprio** no seu storage via `VITE_MEDIA_CDN_URL` em vez de hotlink direto |
| **Geração via IA usando `fallbackPrompt`** | Criar identidade visual própria padronizada | Visual 100% uniforme sem direitos de imagem de terceiros | Revisar sempre a biomecânica gerada com um profissional de Educação Física antes de publicar |
