import { useEffect, useState } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import {
  computeRemainingSeconds,
  useWorkoutStore,
} from '@/features/workouts/store/useWorkoutStore';
import { Button } from '@/shared/components/Button';
import { triggerHapticSuccess } from '@/shared/platform/nativeBridge';
import { playRestCompleteBeep, unlockAudioContext } from '@/shared/utils/audioBeep';

const PRESETS = [45, 60, 90] as const;

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function RestTimerBar() {
  const restTimer = useWorkoutStore((s) => s.restTimer);
  const startRestTimer = useWorkoutStore((s) => s.startRestTimer);
  const pauseRestTimer = useWorkoutStore((s) => s.pauseRestTimer);
  const resumeRestTimer = useWorkoutStore((s) => s.resumeRestTimer);
  const adjustRestTimer = useWorkoutStore((s) => s.adjustRestTimer);
  const stopRestTimer = useWorkoutStore((s) => s.stopRestTimer);
  const markTimerFinished = useWorkoutStore((s) => s.markTimerFinished);
  const profileSound = useAuthStore((s) => s.profile?.preferences.restTimerSound);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [soundEnabled, setSoundEnabled] = useState(() => profileSound ?? true);
  const [justFinished, setJustFinished] = useState(false);

  useEffect(() => {
    if (typeof profileSound === 'boolean') {
      setSoundEnabled(profileSound);
    }
  }, [profileSound]);

  const remainingSeconds = computeRemainingSeconds(restTimer, nowMs);
  const progressPct =
    restTimer.durationSeconds > 0
      ? Math.max(0, Math.min(100, (remainingSeconds / restTimer.durationSeconds) * 100))
      : 0;

  // Tick resiliente + resincronização instantânea quando volta de tela bloqueada no iOS
  useEffect(() => {
    if (!restTimer.isRunning) return;

    const sync = () => setNowMs(Date.now());
    sync();
    const interval = window.setInterval(sync, 250);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', sync);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', sync);
    };
  }, [restTimer.isRunning, restTimer.endsAt]);

  // Dispara alerta sonoro e tátil exatamente uma vez ao zerar
  useEffect(() => {
    if (restTimer.isRunning && restTimer.endsAt !== null && remainingSeconds === 0) {
      markTimerFinished(restTimer.endsAt);
      setJustFinished(true);
      if (soundEnabled) {
        playRestCompleteBeep();
      }
      void triggerHapticSuccess();
    }
  }, [
    restTimer.isRunning,
    restTimer.endsAt,
    remainingSeconds,
    soundEnabled,
    markTimerFinished,
  ]);

  const handleStartPreset = (sec: number) => {
    unlockAudioContext();
    setJustFinished(false);
    setNowMs(Date.now());
    startRestTimer(sec);
  };

  const handleTogglePlayPause = () => {
    unlockAudioContext();
    setJustFinished(false);
    const now = Date.now();
    setNowMs(now);
    if (restTimer.isRunning) {
      pauseRestTimer(now);
    } else if (restTimer.pausedRemainingSeconds && restTimer.pausedRemainingSeconds > 0) {
      resumeRestTimer(now);
    } else {
      startRestTimer(restTimer.durationSeconds, now);
    }
  };

  const showReset =
    restTimer.isRunning || restTimer.pausedRemainingSeconds !== null || justFinished;

  return (
    <section
      aria-label="Cronômetro de descanso"
      className={`overflow-hidden rounded-2xl border p-3 shadow-xl transition-colors ${
        justFinished
          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950'
          : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
      }`}
    >
      {/* Linha 1: Visor compacto + Som, Play/Pause e Zerar (sempre cabe em 320px+) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              restTimer.isRunning
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
            }`}
          >
            <Timer className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              {justFinished
                ? 'Descanso finalizado!'
                : restTimer.isRunning
                  ? 'Descansando...'
                  : 'Descanso'}
            </p>
            <p
              data-testid="rest-timer-display"
              className="font-mono text-2xl font-extrabold leading-none text-[var(--text-primary)]"
            >
              {formatTime(remainingSeconds)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label={soundEnabled ? 'Silenciar alerta do cronômetro' : 'Ativar som do cronômetro'}
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (useAuthStore.getState().status === 'authenticated') {
                void updateProfile({ preferences: { restTimerSound: next } }).catch(() => {});
              }
            }}
          >
            {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </Button>

          {showReset && (
            <Button
              variant="outline"
              size="icon"
              aria-label="Zerar cronômetro"
              onClick={() => {
                setJustFinished(false);
                stopRestTimer();
              }}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}

          <Button
            variant="primary"
            size="icon"
            haptic
            aria-label={restTimer.isRunning ? 'Pausar descanso' : 'Iniciar descanso'}
            onClick={handleTogglePlayPause}
          >
            {restTimer.isRunning ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5 fill-current" />
            )}
          </Button>
        </div>
      </div>

      {/* Barra de progresso visual */}
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Linha 2: Grade equilibrada com -15s, presets 45s/60s/90s e +15s (>= 44px altura) */}
      <div className="mt-2.5 grid grid-cols-5 gap-1.5">
        <button
          type="button"
          aria-label="Diminuir 15 segundos"
          onClick={() => {
            setJustFinished(false);
            setNowMs(Date.now());
            adjustRestTimer(-15);
          }}
          className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-xs font-extrabold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
        >
          -15s
        </button>

        {PRESETS.map((sec) => {
          const active = restTimer.isRunning && restTimer.durationSeconds === sec;
          return (
            <button
              key={sec}
              type="button"
              onClick={() => handleStartPreset(sec)}
              className={`min-h-[44px] rounded-xl border text-xs font-extrabold transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--accent)]'
              }`}
            >
              {sec}s
            </button>
          );
        })}

        <button
          type="button"
          aria-label="Adicionar 15 segundos"
          onClick={() => {
            setJustFinished(false);
            setNowMs(Date.now());
            adjustRestTimer(15);
          }}
          className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-xs font-extrabold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
        >
          +15s
        </button>
      </div>
    </section>
  );
}
