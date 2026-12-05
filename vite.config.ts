import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icons/apple-touch-icon-180.png',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'icons/icon-512-maskable.png',
      ],
      manifest: {
        id: '/',
        name: 'DestravaFIT — Facilitador Visual de Treinos',
        short_name: 'DestravaFIT',
        description:
          'Facilitador visual de treinos para iniciantes: execução correta em vídeo curto, busca instantânea, fichas e cronômetro de descanso.',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F8FAFC',
        theme_color: '#0F172A',
        categories: ['fitness', 'health', 'lifestyle'],
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],
        // Não precachear todos os MP4 de uma vez para não estourar cota inicial do Safari/iOS;
        // eles são cacheados sob demanda com suporte a HTTP 206 Range Requests.
        globIgnores: ['**/media/videos/**'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/media/videos/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'exercise-videos-v2',
              rangeRequests: true,
              cacheableResponse: {
                statuses: [200],
              },
              expiration: {
                maxEntries: 150,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 dias (cobre todos os 90+ exercícios HD)
              },
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/media/thumbs/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'exercise-thumbs-v2',
              cacheableResponse: {
                statuses: [0, 200],
              },
              expiration: {
                maxEntries: 150,
                maxAgeSeconds: 60 * 60 * 24 * 60,
              },
            },
          },
          {
            urlPattern: ({ url }) => url.hostname.includes('supabase.co'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'supabase-api-v1',
              cacheableResponse: {
                statuses: [0, 200],
              },
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) {
            return 'vendor';
          }
          if (id.includes('node_modules/zustand') || id.includes('node_modules/zod')) {
            return 'state';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons';
          }
          if (
            id.includes(`${path.sep}src${path.sep}features${path.sep}exercises${path.sep}visuals${path.sep}`) ||
            id.includes('/src/features/exercises/visuals/')
          ) {
            return 'visuals';
          }
          if (id.includes(`${path.sep}src${path.sep}data${path.sep}`) || id.includes('/src/data/')) {
            return 'catalog';
          }
          return undefined;
        },
      },
    },
  },
});
