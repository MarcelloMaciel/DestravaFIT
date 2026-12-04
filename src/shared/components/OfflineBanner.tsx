import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

/**
 * Indicador discreto de modo offline (comum em academias no subsolo/4G fraco).
 * Confirma ao iniciante que o app continua funcionando normalmente sem internet.
 */
export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);

    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-slate-900 px-3 py-2 text-xs font-bold text-amber-300 safe-top dark:bg-amber-950/90"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Modo offline — fichas, guias e exercícios cacheados seguem ativos</span>
    </div>
  );
}
