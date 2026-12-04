import { useState } from 'react';
import { Share, X } from 'lucide-react';
import { isIosSafariNotInstalled } from '@/shared/platform/nativeBridge';

const DISMISS_KEY = 'blindao.ios_pwa_tip_dismissed.v1';

function wasDismissed(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(DISMISS_KEY) === 'true';
  } catch {
    return false;
  }
}

export function PwaInstallPrompt() {
  const [visible, setVisible] = useState(() => isIosSafariNotInstalled() && !wasDismissed());

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, 'true');
    } catch {
      // Ignorado
    }
  };

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-xs">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
        <Share className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
        <p className="font-bold text-[var(--text-primary)]">
          Instale na Tela de Início do iPhone
        </p>
        <p className="mt-0.5">
          Toque no botão <strong>Compartilhar</strong> do Safari e selecione{' '}
          <strong>Adicionar à Tela de Início</strong> para abrir em tela cheia e usar offline
          na academia.
        </p>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dispensar dica de instalação"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
