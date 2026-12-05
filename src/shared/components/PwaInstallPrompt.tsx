import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { isIosSafariNotInstalled } from '@/shared/platform/nativeBridge';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'destravafit.pwa_tip_dismissed.v2';

function wasDismissed(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(DISMISS_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Prompt inteligente cross-platform:
 * - iOS Safari (não instalado): instrui "Compartilhar -> Adicionar à Tela de Início".
 * - Android Chrome / Edge / Desktop PWA: captura `beforeinstallprompt` para instalação em 1 toque.
 */
export function PwaInstallPrompt() {
  const [iosVisible, setIosVisible] = useState(
    () => isIosSafariNotInstalled() && !wasDismissed(),
  );
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    null,
  );

  useEffect(() => {
    if (wasDismissed()) return;

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setDeferredPrompt(null);
      setIosVisible(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const dismiss = () => {
    setIosVisible(false);
    setDeferredPrompt(null);
    try {
      window.localStorage.setItem(DISMISS_KEY, 'true');
    } catch {
      // Ignorado
    }
  };

  const handleAndroidInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        dismiss();
      }
    } catch {
      dismiss();
    }
  };

  if (!iosVisible && !deferredPrompt) return null;

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-xs">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
        {deferredPrompt ? <Download className="h-5 w-5" /> : <Share className="h-5 w-5" />}
      </div>
      <div className="min-w-0 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
        {deferredPrompt ? (
          <>
            <p className="font-bold text-[var(--text-primary)]">
              Instale o DestravaFIT no celular
            </p>
            <p className="mt-0.5">
              Acesso em tela cheia na tela inicial e funcionamento offline dentro da academia.
            </p>
            <button
              type="button"
              onClick={() => void handleAndroidInstall()}
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-contrast)] active:scale-[0.98] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Instalar aplicativo
            </button>
          </>
        ) : (
          <>
            <p className="font-bold text-[var(--text-primary)]">
              Instale na Tela de Início do iPhone
            </p>
            <p className="mt-0.5">
              Toque em <strong>Compartilhar</strong> no Safari e escolha{' '}
              <strong>Adicionar à Tela de Início</strong> para abrir em tela cheia e treinar
              offline.
            </p>
          </>
        )}
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dispensar dica de instalação"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
