import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { createDestravaApi } from './server/apiHandler.mjs';

function destravafitBackendPlugin(): Plugin {
  let apiInstance: ReturnType<typeof createDestravaApi> | null = null;
  const ensureApi = () => {
    if (!apiInstance) {
      apiInstance = createDestravaApi({
        dbPath:
          process.env.DESTRAVAFIT_DB_PATH ||
          path.join(process.cwd(), 'data', 'destravafit.db'),
      });
    }
    return apiInstance;
  };

  return {
    name: 'destravafit-auth-sqlite-backend',
    configureServer(server) {
      const api = ensureApi();
      server.middlewares.use((req, res, next) => {
        if (req.url && req.url.startsWith('/api/')) {
          void api.middleware(req, res, next);
          return;
        }
        next();
      });
    },
    configurePreviewServer(server) {
      const api = ensureApi();
      server.middlewares.use((req, res, next) => {
        if (req.url && req.url.startsWith('/api/')) {
          void api.middleware(req, res, next);
          return;
        }
        next();
      });
    },
    closeBundle() {
      if (apiInstance) {
        apiInstance.close();
        apiInstance = null;
      }
    },
  };
}

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
  plugins: [
    destravafitBackendPlugin(),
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
        orientation: 'any',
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
        navigateFallbackDenylist: [
          /^\/api\//,
          /^\/media\//,
          /^\/icons\//,
          /^\/sw\.js$/,
          /^\/workbox-/,
          /^\/manifest\.webmanifest$/,
        ],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
            handler: 'NetworkOnly',
          },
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
