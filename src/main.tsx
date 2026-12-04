import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from '@/app/App';
import '@/styles/index.css';

// Registra o Service Worker do PWA em produção para cache offline e suporte a vídeos no iOS
if (import.meta.env.PROD) {
  registerSW({
    immediate: true,
    onOfflineReady() {
      // App pronto para funcionar offline na academia
    },
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
