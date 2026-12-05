import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRightLeft,
  CheckCircle2,
  RotateCcw,
  Sun,
  Trophy,
} from 'lucide-react';
import { SEED_EXERCISES, SEED_EXERCISES_BY_ID } from '@/data/seedExercises';
import { EQUIPMENT_META, type Exercise } from '@/domain/models/exercise';
import { ExecutionGuide } from '@/features/exercises/components/ExecutionGuide';
import { ExercisePlayer } from '@/features/exercises/components/ExercisePlayer';
import { findExerciseSubstitutes } from '@/features/exercises/utils/substitutes';
import { ActiveExerciseRow } from '@/features/workouts/components/ActiveExerciseRow';
import { RestTimerBar } from '@/features/workouts/components/RestTimerBar';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Button } from '@/shared/components/Button';
import { useDeviceLayout } from '@/shared/hooks/useDeviceLayout';
import {
  releaseScreenWakeLock,
  requestScreenWakeLock,
  triggerHapticSuccess,
} from '@/shared/platform/nativeBridge';
import { resolveMediaUrl } from '@/shared/platform/supabaseClient';
import { unlockAudioContext } from '@/shared/utils/audioBeep';

export function ActiveWorkoutPage() {
  const { workoutId } = useParams<{ workoutId: string }>();
  const navigate = useNavigate();
  const layout = useDeviceLayout();

  const getWorkoutById = useWorkoutStore((s) => s.getWorkoutById);
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const exerciseWeights = useWorkoutStore((s) => s.exerciseWeights);
  const savedPlan = useWorkoutStore((s) => s.savedPlan);

  const startSession = useWorkoutStore((s) => s.startSession);
  const toggleCompletedItem = useWorkoutStore((s) => s.toggleCompletedItem);
  const toggleSetForItem = useWorkoutStore((s) => s.toggleSetForItem);
  const substituteSessionExercise = useWorkoutStore((s) => s.substituteSessionExercise);
  const setExerciseWeight = useWorkoutStore((s) => s.setExerciseWeight);
  const resetSessionChecklist = useWorkoutStore((s) => s.resetSessionChecklist);
  const finishSession = useWorkoutStore((s) => s.finishSession);
  const startRestTimer = useWorkoutStore((s) => s.startRestTimer);

  const [expandedExercise, setExpandedExercise] = useState<Exercise | null>(null);
  const [subTarget, setSubTarget] = useState<{ itemId: string; exercise: Exercise } | null>(
    null,
  );
  const [keepAwake, setKeepAwake] = useState(false);
  const [finishing, setFinishing] = useState(false);

  const workout = workoutId ? getWorkoutById(workoutId) : undefined;

  useEffect(() => {
    if (workout) {
      startSession(workout);
    }
  }, [workout, startSession]);

  // Re-adquire Wake Lock automaticamente se o usuário voltar de outra aba/tela bloqueada (padrão iOS/W3C)
  useEffect(() => {
    if (!keepAwake) return;
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void requestScreenWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [keepAwake]);

  // Libera Wake Lock automaticamente ao sair da tela de treino
  useEffect(() => {
    return () => {
      void releaseScreenWakeLock();
    };
  }, []);

  const substitutesList = useMemo(() => {
    if (!subTarget) return [];
    const avoidJoint =
      savedPlan?.profile.jointProtection && savedPlan.profile.jointProtection !== 'nenhuma'
        ? savedPlan.profile.jointProtection
        : null;
    return findExerciseSubstitutes(subTarget.exercise, SEED_EXERCISES, {
      limit: 5,
      avoidJoint,
    });
  }, [subTarget, savedPlan]);

  if (!workout) {
    return (
      <div className="mx-auto w-full max-w-3xl py-12 text-center safe-top safe-x">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">
          Ficha não encontrada
        </h1>
        <Link to="/treinos" className="mt-4 inline-block">
          <Button variant="primary">Voltar para Meus Treinos</Button>
        </Link>
      </div>
    );
  }

  const completedIds = activeSession?.completedItemIds ?? [];
  const completedSetsMap = activeSession?.completedSetsByItem ?? {};
  const substitutedMap = activeSession?.substitutedExercises ?? {};

  const totalCount = workout.items.length;
  const completedCount = workout.items.filter((i) => completedIds.includes(i.id)).length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const allDone = totalCount > 0 && completedCount === totalCount;

  const handleToggleWakeLock = async () => {
    if (keepAwake) {
      await releaseScreenWakeLock();
      setKeepAwake(false);
    } else {
      const ok = await requestScreenWakeLock();
      setKeepAwake(ok);
    }
  };

  const handleFinish = () => {
    if (finishing) return;
    setFinishing(true);
    void releaseScreenWakeLock();
    finishSession(totalCount);
    navigate('/treinos');
  };

  const progressCard = (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-xs">
      <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
        <span className="text-[var(--text-secondary)]">
          {completedCount} de {totalCount} exercícios concluídos
        </span>
        <span className="text-[var(--accent)]">{progressPct}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );

  const completionBanner = allDone ? (
    <div className="rounded-2xl border border-emerald-500/50 bg-emerald-500/15 p-4 text-center">
      <Trophy className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-400" />
      <h2 className="mt-2 text-base font-extrabold text-[var(--text-primary)]">
        Treino concluído! Excelente trabalho!
      </h2>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">
        Cada treino completado com boa postura constrói confiança e resultado.
      </p>
      <Button
        variant="primary"
        size="md"
        haptic
        disabled={finishing}
        onClick={handleFinish}
        className="mt-3 w-full"
      >
        <CheckCircle2 className="h-4 w-4" />
        {finishing ? 'Salvando…' : 'Finalizar e salvar no histórico'}
      </Button>
    </div>
  ) : null;

  return (
    <div className="mx-auto w-full max-w-6xl pt-3 pb-workout-safe safe-x lg:pt-6">
      {/* Cabeçalho */}
      <header className="mb-4 space-y-3 lg:mb-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              variant="outline"
              size="icon"
              aria-label="Voltar para Meus Treinos"
              onClick={() => navigate('/treinos')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--accent)]">
                Modo Treino
              </p>
              <h1 className="fluid-page-title truncate font-extrabold text-[var(--text-primary)]">
                {workout.name}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant={keepAwake ? 'primary' : 'ghost'}
              size="icon"
              aria-pressed={keepAwake}
              aria-label="Manter tela acesa durante o treino"
              onClick={() => void handleToggleWakeLock()}
              title="Manter tela acesa"
            >
              <Sun className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Reiniciar checklist"
              onClick={resetSessionChecklist}
              title="Reiniciar checklist"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* No Mobile exibe barra de progresso e conclusão no topo */}
        {!layout.isDesktop && (
          <>
            {progressCard}
            {completionBanner}
          </>
        )}
      </header>

      {/* Área principal: 2 colunas no Desktop (Checklist + Painel sticky de Cronômetro); 1 coluna no iPhone */}
      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
        {/* Checklist Ativo */}
        <section
          aria-label="Checklist de exercícios"
          className="space-y-3 lg:col-span-7 xl:col-span-8"
        >
          {workout.items.map((item, idx) => {
            const effectiveExId = substitutedMap[item.id] ?? item.exerciseId;
            const ex = SEED_EXERCISES_BY_ID[effectiveExId];
            if (!ex) return null;
            const isCompleted = completedIds.includes(item.id);
            const doneSets = completedSetsMap[item.id] ?? (isCompleted ? item.sets : 0);
            return (
              <ActiveExerciseRow
                key={item.id}
                item={item}
                exercise={ex}
                isSubstituted={Boolean(substitutedMap[item.id])}
                index={idx}
                completed={isCompleted}
                completedSets={doneSets}
                savedWeight={exerciseWeights[ex.id] ?? ''}
                onWeightChange={(val) => setExerciseWeight(ex.id, val)}
                onToggleSet={(setIdx) => {
                  const incremented = toggleSetForItem(item.id, setIdx, item.sets);
                  if (incremented) {
                    unlockAudioContext();
                  }
                }}
                onToggleComplete={() => {
                  const newlyDone = toggleCompletedItem(item.id, item.sets);
                  if (newlyDone) {
                    unlockAudioContext();
                  }
                }}
                onExpandExecution={() => setExpandedExercise(ex)}
                onOpenSubstitutes={() => setSubTarget({ itemId: item.id, exercise: ex })}
                onStartRest={(sec) => {
                  unlockAudioContext();
                  startRestTimer(sec);
                }}
              />
            );
          })}

          {!layout.isDesktop && !allDone && (
            <div className="pt-2 text-center">
              <Button variant="outline" size="md" onClick={handleFinish} className="w-full">
                Encerrar sessão de treino
              </Button>
            </div>
          )}
        </section>

        {/* Painel lateral fixo exclusivo Desktop (Progresso + Cronômetro + Ação de encerrar) */}
        {layout.isDesktop && (
          <aside className="sticky top-6 space-y-4 lg:col-span-5 xl:col-span-4">
            {progressCard}
            <RestTimerBar />
            {completionBanner ?? (
              <Button variant="outline" size="md" onClick={handleFinish} className="w-full">
                Encerrar sessão de treino
              </Button>
            )}
          </aside>
        )}
      </div>

      {/* Cronômetro de Descanso Dockado exclusivamente no Mobile (acima da BottomNav e respeitando safe-areas) */}
      {!layout.isDesktop && !layout.keyboardOpen && (
        <div
          className={`fixed inset-x-0 z-30 mx-auto max-w-2xl px-3 ${
            layout.isCompactLandscape
              ? 'bottom-[calc(3.6rem+env(safe-area-inset-bottom,0px))]'
              : 'bottom-[calc(4.4rem+env(safe-area-inset-bottom,0px))]'
          }`}
          style={{
            paddingLeft: 'max(0.75rem, env(safe-area-inset-left, 0px))',
            paddingRight: 'max(0.75rem, env(safe-area-inset-right, 0px))',
          }}
        >
          <RestTimerBar />
        </div>
      )}

      {/* Bottom Sheet de Execução Completa em 1 toque (Player iOS + Guia 5s) */}
      <BottomSheet
        open={expandedExercise !== null}
        onClose={() => setExpandedExercise(null)}
        title={expandedExercise?.name ?? ''}
        subtitle={expandedExercise?.primaryMuscle}
        size="lg"
      >
        {expandedExercise && (
          <div className="space-y-4">
            <ExercisePlayer exercise={expandedExercise} compact />
            <ExecutionGuide exercise={expandedExercise} />
          </div>
        )}
      </BottomSheet>

      {/* Bottom Sheet de Substituição Rápida (Aparelho ocupado!) */}
      <BottomSheet
        open={subTarget !== null}
        onClose={() => setSubTarget(null)}
        title="Aparelho ocupado? Trocar agora"
        subtitle={
          subTarget
            ? `Opções equivalentes para ${subTarget.exercise.name} (válido só neste treino)`
            : undefined
        }
      >
        <div className="space-y-2.5">
          {substitutesList.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => {
                if (!subTarget) return;
                substituteSessionExercise(subTarget.itemId, sub.id);
                void triggerHapticSuccess();
                setSubTarget(null);
              }}
              className="flex min-h-[64px] w-full items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-2.5 text-left transition-colors hover:border-[var(--accent)] cursor-pointer"
            >
              <img
                src={resolveMediaUrl(sub.thumbnailUrl)}
                alt={sub.name}
                className="aspect-[4/3] w-16 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                  {sub.name}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {EQUIPMENT_META[sub.equipment].label} · {sub.primaryMuscle}
                </p>
              </div>
              <ArrowRightLeft className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}
