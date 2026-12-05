import { useState } from 'react';
import { Database, Download, Trash2, X } from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { Button } from '@/shared/components/Button';

/**
 * Banner de migração segura: quando existem dados locais antigos sem proprietário
 * neste navegador, pergunta explicitamente ao usuário autenticado se deseja importar
 * esses registros para a sua conta, evitando associação aleatória ou duplicação.
 */
export function LegacyMigrationBanner() {
  const user = useAuthStore((s) => s.user);
  const legacyDataSummary = useAuthStore((s) => s.legacyDataSummary);
  const dismissed = useAuthStore((s) => s.legacyBannerDismissed);
  const importLegacyData = useAuthStore((s) => s.importLegacyDataToCurrentAccount);
  const dismissLegacyBanner = useAuthStore((s) => s.dismissLegacyBanner);

  const [importing, setImporting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (feedback) {
    return (
      <div className="mx-auto w-full max-w-6xl pt-3 safe-x">
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 dark:text-emerald-200"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Fechar aviso"
            className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-emerald-500/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  if (!user || !legacyDataSummary || dismissed) return null;

  const parts: string[] = [];
  if (legacyDataSummary.hasPlan) parts.push('1 plano personalizado');
  if (legacyDataSummary.workoutsCount > 0) parts.push(`${legacyDataSummary.workoutsCount} ficha(s)`);
  if (legacyDataSummary.historyCount > 0) parts.push(`${legacyDataSummary.historyCount} treino(s) no histórico`);
  if (legacyDataSummary.favoritesCount > 0) parts.push(`${legacyDataSummary.favoritesCount} favorito(s)`);
  if (legacyDataSummary.weightsCount > 0) parts.push(`${legacyDataSummary.weightsCount} carga(s)`);

  const handleImport = async () => {
    setImporting(true);
    setError(null);
    try {
      const msg = await importLegacyData();
      setFeedback(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao migrar dados locais.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl pt-3 safe-x">
      <section
        aria-label="Migração de dados locais anteriores"
        className="rounded-2xl border border-sky-500/35 bg-sky-500/10 p-3.5 shadow-xs"
      >
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white">
            <Database className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-extrabold text-[var(--text-primary)]">
              Dados locais anteriores encontrados neste dispositivo
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Encontramos {parts.join(', ')} salvos antes da criação de contas. Deseja importar
              esses dados para a conta <strong>{user.email}</strong>?
            </p>
            {error && (
              <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                size="md"
                haptic
                disabled={importing}
                onClick={handleImport}
                className="text-xs"
              >
                <Download className="h-4 w-4" />
                <span>{importing ? 'Importando…' : 'Importar para minha conta'}</span>
              </Button>
              <Button
                variant="outline"
                size="md"
                disabled={importing}
                onClick={() => dismissLegacyBanner(false)}
                className="text-xs"
              >
                Agora não
              </Button>
              <button
                type="button"
                disabled={importing}
                onClick={() => dismissLegacyBanner(true)}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2 text-xs font-semibold text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Descartar</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
