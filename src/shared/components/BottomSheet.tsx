import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Impede fechamento clicando fora (ex.: aviso obrigatório de 1º acesso) */
  dismissible?: boolean;
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  dismissible = true,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissible) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, dismissible, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl border-t border-[var(--border-subtle)] sm:rounded-3xl sm:border">
        {/* Indicador ergonômico estilo iOS */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <span className="h-1.5 w-11 rounded-full bg-[var(--border-strong)]/60" />
        </div>

        {/* Cabeçalho fixo */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="text-lg font-bold leading-snug text-[var(--text-primary)]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">{subtitle}</p>
            )}
          </div>
          {dismissible && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Fechar"
              onClick={onClose}
              className="-mr-2 shrink-0"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>

        {/* Corpo rolável */}
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

        {/* Rodapé opcional fixo com safe area */}
        {footer && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 pt-3 pb-[calc(0.85rem+env(safe-area-inset-bottom,0px))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
