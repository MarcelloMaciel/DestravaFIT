import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  Calendar,
  Check,
  Clock,
  Dumbbell,
  HeartPulse,
  History,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { SEED_EXERCISES, SEED_EXERCISES_BY_ID } from '@/data/seedExercises';
import {
  DIFFICULTY_META,
  EQUIPMENT_META,
  type Difficulty,
} from '@/domain/models/exercise';
import {
  CARDIO_MODALITIES,
  CARDIO_MODALITY_META,
  type CardioModality,
} from '@/domain/models/workout';
import { findExerciseSubstitutes } from '@/features/exercises/utils/substitutes';
import { PlanDayCard } from '@/features/planner/components/PlanDayCard';
import {
  CARDIO_MODE_META,
  EQUIPMENT_ACCESS_META,
  JOINT_PROTECTION_META,
  PLAN_GOAL_META,
  PRIORITY_MUSCLE_META,
  WEEKDAYS_FULL,
  analyzeScheduleRecovery,
  buildCardioPrescription,
  formatCardioSummary,
  generatePersonalizedPlan,
  type CardioMode,
  type EquipmentAccess,
  type GeneratedPlan,
  type JointProtection,
  type PlanGoal,
  type PriorityMuscleKey,
  type UserPlanProfile,
} from '@/features/planner/planGenerator';
import { WorkoutBuilderModal } from '@/features/workouts/components/WorkoutBuilderModal';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Button } from '@/shared/components/Button';
import { triggerHapticSuccess, triggerHapticTap } from '@/shared/platform/nativeBridge';

const DEFAULT_PROFILE: UserPlanProfile = {
  goal: 'hipertrofia',
  level: 'iniciante',
  daysPerWeek: 3,
  equipmentAccess: 'academia_completa',
  sessionMinutes: 60,
  jointProtection: 'nenhuma',
  cardioMode: 'moderado',
  customCardioMinutes: 25,
  preferredCardioModalities: ['esteira', 'bicicleta'],
  priorityMuscles: [],
};

const ORDERED_GOALS: PlanGoal[] = [
  'hipertrofia',
  'emagrecimento',
  'forca',
  'condicionamento',
  'manutencao',
  'saude_adaptacao',
  'gluteos_pernas',
  'superiores_postura',
];

const FREQUENCY_SPLIT_SUMMARY: Record<
  2 | 3 | 4 | 5,
  { title: string; subtitle: string; days: string[] }
> = {
  2: {
    title: 'Full Body Inteligente (2 dias)',
    subtitle: 'Corpo inteiro nos 2 dias com variação de movimentos sem repetição.',
    days: [
      'Dia 1: Full Body A (Peito, Costas, Ombros, Pernas, Glúteos, Braços e Core)',
      'Dia 2: Full Body B (Estímulos variados do corpo inteiro)',
    ],
  },
  3: {
    title: 'Divisão Média (3 dias)',
    subtitle: 'Superiores, Inferiores e Misto + Core equilibrando volume semanal.',
    days: [
      'Dia 1: Membros Superiores (Peito, Costas, Ombros, Bíceps e Tríceps)',
      'Dia 2: Membros Inferiores (Quadríceps, Posterior, Glúteos e Panturrilhas)',
      'Dia 3: Treino Misto (Superiores, Inferiores e Core priorizando menor volume)',
    ],
  },
  4: {
    title: 'Divisão Específica (4 dias)',
    subtitle: 'Maior foco por grupo muscular com recuperação distribuída.',
    days: [
      'Segunda-feira: Peito e Tríceps',
      'Terça-feira: Costas e Bíceps',
      'Quinta-feira: Pernas Completas (Quadríceps, Posterior, Glúteos e Panturrilhas)',
      'Sexta-feira: Ombros e Core',
    ],
  },
  5: {
    title: 'Divisão Completa (5 dias)',
    subtitle: 'Máxima variedade de exercícios e estímulo detalhado.',
    days: [
      'Segunda-feira: Peito e Tríceps',
      'Terça-feira: Costas e Bíceps',
      'Quarta-feira: Pernas Completas',
      'Quinta-feira: Ombros e Trapézio',
      'Sexta-feira: Complementar (Superiores, Braços e Core)',
    ],
  },
};

const LEVEL_OPTIONS: { value: Difficulty; label: string; detail: string }[] = [
  {
    value: 'iniciante',
    label: 'Iniciante',
    detail: 'Movimentos guiados, volume moderado e foco total em técnica.',
  },
  {
    value: 'intermediario',
    label: 'Intermediário',
    detail: 'Equilíbrio entre compostos e isoladores com progressão estruturada.',
  },
  {
    value: 'avancado',
    label: 'Avançado',
    detail: 'Maior densidade técnica, combinações variadas e estímulos completos.',
  },
];

const SESSION_MINUTES_OPTIONS: (30 | 45 | 60 | 75 | 90)[] = [30, 45, 60, 75, 90];
const CUSTOM_CARDIO_MINUTE_OPTIONS = [10, 15, 20, 25, 30, 40, 45];

export function PersonalizedPlanPage() {
  const navigate = useNavigate();
  const {
    savedPlan,
    workoutHistory,
    applyGeneratedPlan,
    clearSavedPlan,
    startSession,
    replacePlanExercise,
    regeneratePlanDay,
    movePlanWeekdaySlot,
    updatePlanDayCardio,
    togglePlanItemCompleted,
    togglePlanSetCompleted,
    updatePlanItemActualReps,
    completePlanDayToHistory,
  } = useWorkoutStore();

  const [viewMode, setViewMode] = useState<'wizard' | 'preview' | 'dashboard'>(() =>
    savedPlan ? 'dashboard' : 'wizard',
  );
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [profile, setProfile] = useState<UserPlanProfile>(() =>
    savedPlan?.profile
      ? { ...DEFAULT_PROFILE, ...savedPlan.profile }
      : DEFAULT_PROFILE,
  );
  const [previewPlan, setPreviewPlan] = useState<GeneratedPlan | null>(null);
  const [swapSourceSlotIdx, setSwapSourceSlotIdx] = useState<number | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [subState, setSubState] = useState<{
    workoutId: string;
    itemId: string;
    exerciseId: string;
  } | null>(null);
  const [completedToast, setCompletedToast] = useState<string | null>(null);

  const effectiveMode: 'wizard' | 'preview' | 'dashboard' =
    viewMode === 'dashboard' && !savedPlan ? 'wizard' : viewMode;

  const smartCardioPreview = useMemo(() => {
    return buildCardioPrescription(profile, false, 0);
  }, [profile]);

  const handleTogglePriorityMuscle = (key: PriorityMuscleKey) => {
    void triggerHapticTap();
    setProfile((prev) => {
      const current = prev.priorityMuscles ?? [];
      const exists = current.includes(key);
      return {
        ...prev,
        priorityMuscles: exists
          ? current.filter((item) => item !== key)
          : [...current, key],
      };
    });
  };

  const handleToggleCardioModality = (mod: CardioModality) => {
    void triggerHapticTap();
    setProfile((prev) => {
      const current = prev.preferredCardioModalities ?? [];
      const exists = current.includes(mod);
      const next = exists
        ? current.filter((m) => m !== mod)
        : [...current, mod];
      return {
        ...prev,
        preferredCardioModalities: next.length > 0 ? next : [mod],
      };
    });
  };

  const handleGenerate = () => {
    void triggerHapticSuccess();
    const generated = generatePersonalizedPlan(profile, SEED_EXERCISES);
    setPreviewPlan(generated);
    setSwapSourceSlotIdx(null);
    setViewMode('preview');
  };

  const handleApplyPreview = () => {
    if (!previewPlan) return;
    void triggerHapticSuccess();
    applyGeneratedPlan(previewPlan, true);
    setPreviewPlan(null);
    setSwapSourceSlotIdx(null);
    setViewMode('dashboard');
  };

  const handleMovePreviewSlot = (fromIdx: number, toIdx: number) => {
    if (!previewPlan || fromIdx === toIdx) return;
    setPreviewPlan((prev) => {
      if (!prev) return prev;
      const nextSchedule = prev.weeklySchedule.map((slot) => ({ ...slot }));
      const a = nextSchedule[fromIdx];
      const b = nextSchedule[toIdx];
      if (!a || !b) return prev;
      nextSchedule[fromIdx] = {
        ...a,
        workoutIndex: b.workoutIndex,
        label: b.label,
      };
      nextSchedule[toIdx] = {
        ...b,
        workoutIndex: a.workoutIndex,
        label: a.label,
      };
      return {
        ...prev,
        weeklySchedule: nextSchedule,
        recoveryWarnings: analyzeScheduleRecovery(
          nextSchedule,
          prev.workouts,
          SEED_EXERCISES_BY_ID,
        ),
      };
    });
  };

  const handleSlotClick = (slotIdx: number, isPreview: boolean) => {
    void triggerHapticTap();
    if (swapSourceSlotIdx === null) {
      setSwapSourceSlotIdx(slotIdx);
      return;
    }
    if (swapSourceSlotIdx === slotIdx) {
      setSwapSourceSlotIdx(null);
      return;
    }
    if (isPreview) {
      handleMovePreviewSlot(swapSourceSlotIdx, slotIdx);
    } else {
      movePlanWeekdaySlot(swapSourceSlotIdx, slotIdx);
    }
    setSwapSourceSlotIdx(null);
  };

  const activePlan = effectiveMode === 'preview' ? previewPlan : savedPlan;

  const orderedWorkoutEntries = useMemo(() => {
    if (!activePlan) return [];
    const entries: {
      workoutIndex: number;
      weekdayLabel: string;
      weekdayOrder: number;
    }[] = [];

    activePlan.weeklySchedule.forEach((slot, slotIdx) => {
      if (slot.workoutIndex !== null && activePlan.workouts[slot.workoutIndex]) {
        entries.push({
          workoutIndex: slot.workoutIndex,
          weekdayLabel:
            slot.fullDayLabel ?? WEEKDAYS_FULL[slotIdx]?.full ?? slot.dayLabel,
          weekdayOrder: slotIdx,
        });
      }
    });

    activePlan.workouts.forEach((_wk, idx) => {
      if (!entries.some((e) => e.workoutIndex === idx)) {
        entries.push({
          workoutIndex: idx,
          weekdayLabel: `Dia ${idx + 1}`,
          weekdayOrder: 100 + idx,
        });
      }
    });

    return entries.sort((a, b) => a.weekdayOrder - b.weekdayOrder);
  }, [activePlan]);

  const substituteCandidates = useMemo(() => {
    if (!subState) return [];
    const target = SEED_EXERCISES_BY_ID[subState.exerciseId];
    if (!target) return [];
    const avoidJoint =
      activePlan?.profile.jointProtection &&
      activePlan.profile.jointProtection !== 'nenhuma'
        ? activePlan.profile.jointProtection
        : undefined;

    const currentWorkout = activePlan?.workouts.find((w) => w.id === subState.workoutId);
    const existingIds = new Set(currentWorkout?.items.map((i) => i.exerciseId) ?? []);

    const directSubs = findExerciseSubstitutes(target, SEED_EXERCISES, {
      limit: 10,
      avoidJoint,
    });

    const sameGroupExtras = SEED_EXERCISES.filter(
      (ex) =>
        ex.id !== target.id &&
        (ex.muscleGroup === target.muscleGroup || ex.category === target.category) &&
        !directSubs.some((s) => s.id === ex.id),
    ).slice(0, 6);

    const combined = [...directSubs, ...sameGroupExtras];
    return combined.map((ex) => ({
      exercise: ex,
      alreadyInWorkout: existingIds.has(ex.id),
    }));
  }, [subState, activePlan]);

  return (
    <div className="mx-auto w-full max-w-5xl pt-4 pb-nav-safe safe-top safe-x lg:pt-6">
      {/* Cabeçalho */}
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3 lg:mb-6">
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Meu Plano Inteligente
          </span>
          <h1 className="fluid-page-title mt-2 font-extrabold tracking-tight text-[var(--text-primary)]">
            {effectiveMode === 'dashboard'
              ? 'Seu Plano Semanal'
              : effectiveMode === 'preview'
                ? 'Prévia do Seu Plano'
                : 'Monte seu treino ideal'}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {effectiveMode === 'dashboard'
              ? 'Acompanhe séries, cardio, edite exercícios, reorganize seus dias e registre seus treinos.'
              : effectiveMode === 'preview'
                ? 'Revise cada dia da divisão semanal, tempo estimado e cardio antes de salvar.'
                : 'Divisão automática de 2 a 5 dias calibrada pelo seu objetivo, tempo e cardio.'}
          </p>
        </div>

        {effectiveMode === 'wizard' && savedPlan && (
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={() => {
              void triggerHapticTap();
              setViewMode('dashboard');
            }}
          >
            Voltar ao plano
          </Button>
        )}
      </header>

      {/* ==================== WIZARD (4 PASSOS) ==================== */}
      {effectiveMode === 'wizard' && (
        <section aria-label="Questionário de criação do plano">
          {/* Indicador de passos */}
          <div className="mb-5 flex items-center gap-2">
            {([1, 2, 3, 4] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStep(s)}
                aria-label={`Passo ${s}`}
                className={`h-2.5 flex-1 rounded-full transition-colors cursor-pointer ${
                  s <= step
                    ? 'bg-[var(--accent)]'
                    : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />
            ))}
            <span className="ml-1 shrink-0 text-xs font-bold text-[var(--text-muted)]">
              Passo {step}/4
            </span>
          </div>

          {/* PASSO 1: OBJETIVO */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                  1. Qual é o seu objetivo principal?
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Ajustamos repetições, descanso, volume e sugestão automática de cardio.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:gap-3">
                {ORDERED_GOALS.map((goalKey) => {
                  const meta = PLAN_GOAL_META[goalKey];
                  const selected = profile.goal === goalKey;
                  return (
                    <button
                      key={goalKey}
                      type="button"
                      onClick={() => {
                        void triggerHapticTap();
                        setProfile((prev) => ({ ...prev, goal: goalKey }));
                      }}
                      className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all active:scale-[0.99] cursor-pointer ${
                        selected
                          ? 'border-[var(--accent)] bg-emerald-500/10 ring-2 ring-emerald-500/20'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-[var(--text-primary)]">
                            {meta.label}
                          </span>
                          <span className="rounded-md bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--text-secondary)]">
                            {meta.badge}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {meta.description}
                        </p>
                      </div>
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                            : 'border-[var(--border-subtle)]'
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    void triggerHapticTap();
                    setStep(2);
                  }}
                >
                  Próximo <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {/* PASSO 2: NÍVEL E FREQUÊNCIA */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                  2. Nível e dias de treino na semana
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  A divisão dos grupos musculares muda completamente conforme a frequência semanal.
                </p>
              </div>

              {/* Nível */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Experiência atual
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {LEVEL_OPTIONS.map((opt) => {
                    const selected = profile.level === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          void triggerHapticTap();
                          setProfile((prev) => ({ ...prev, level: opt.value }));
                        }}
                        className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[var(--accent)] bg-emerald-500/10 ring-2 ring-emerald-500/20'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        <p className="text-sm font-extrabold text-[var(--text-primary)]">
                          {opt.label}
                        </p>
                        <p className="mt-1 text-[11px] leading-snug text-[var(--text-secondary)]">
                          {opt.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Frequência semanal */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Quantos dias por semana?
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {([2, 3, 4, 5] as const).map((days) => {
                    const selected = profile.daysPerWeek === days;
                    const splitShort =
                      days === 2
                        ? 'Full Body'
                        : days === 3
                          ? 'Sup / Inf / Misto'
                          : days === 4
                            ? 'Divisão ABCD'
                            : 'Divisão ABCDE';
                    return (
                      <button
                        key={days}
                        type="button"
                        onClick={() => {
                          void triggerHapticTap();
                          setProfile((prev) => ({ ...prev, daysPerWeek: days }));
                        }}
                        className={`flex min-h-[72px] flex-col items-center justify-center rounded-2xl border p-3 text-center transition-all cursor-pointer ${
                          selected
                            ? 'border-[var(--accent)] bg-emerald-500/10 ring-2 ring-emerald-500/20'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        <span className="text-lg font-extrabold text-[var(--text-primary)]">
                          {days}x
                        </span>
                        <span className="mt-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                          {splitShort}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Preview da divisão selecionada */}
                <div className="mt-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3.5">
                  <p className="text-xs font-extrabold text-[var(--text-primary)]">
                    {FREQUENCY_SPLIT_SUMMARY[profile.daysPerWeek].title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    {FREQUENCY_SPLIT_SUMMARY[profile.daysPerWeek].subtitle}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {FREQUENCY_SPLIT_SUMMARY[profile.daysPerWeek].days.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-1.5 text-[11px] text-[var(--text-primary)]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep(1)}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar
                </Button>
                <Button
                  type="button"
                  size="lg"
                  className="flex-1"
                  onClick={() => {
                    void triggerHapticTap();
                    setStep(3);
                  }}
                >
                  Próximo <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {/* PASSO 3: TEMPO, EQUIPAMENTOS E CARDIO INTELIGENTE */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                  3. Tempo, equipamentos e cardio
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Ajustamos a quantidade de exercícios e o cardio ao seu tempo real de academia.
                </p>
              </div>

              {/* Tempo por sessão */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Tempo disponível por treino
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {SESSION_MINUTES_OPTIONS.map((mins) => {
                    const selected = profile.sessionMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => {
                          void triggerHapticTap();
                          setProfile((prev) => ({ ...prev, sessionMinutes: mins }));
                        }}
                        className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border text-center transition-all cursor-pointer ${
                          selected
                            ? 'border-[var(--accent)] bg-emerald-500/10 ring-2 ring-emerald-500/20'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        <span className="text-sm font-extrabold text-[var(--text-primary)]">
                          {mins}
                        </span>
                        <span className="text-[10px] text-[var(--text-secondary)]">min</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preferência de equipamentos */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Preferência de exercícios
                </p>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {(Object.keys(EQUIPMENT_ACCESS_META) as EquipmentAccess[]).map((eqKey) => {
                    const meta = EQUIPMENT_ACCESS_META[eqKey];
                    const selected = profile.equipmentAccess === eqKey;
                    return (
                      <button
                        key={eqKey}
                        type="button"
                        onClick={() => {
                          void triggerHapticTap();
                          setProfile((prev) => ({ ...prev, equipmentAccess: eqKey }));
                        }}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[var(--accent)] bg-emerald-500/10 ring-2 ring-emerald-500/20'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-[var(--text-primary)]">
                            {meta.label}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {meta.description}
                          </p>
                        </div>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                              : 'border-[var(--border-subtle)]'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sistema Inteligente de Cardio */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center gap-2">
                  <HeartPulse className="h-4 w-4 text-rose-500" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-extrabold text-[var(--text-primary)]">
                      Incluir cardio inteligente?
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Calibrado pelo seu objetivo ({PLAN_GOAL_META[profile.goal].shortLabel}) e tempo.
                    </p>
                  </div>
                </div>

                {/* Sim ou Não rápido */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void triggerHapticTap();
                      setProfile((prev) => ({
                        ...prev,
                        cardioMode:
                          prev.cardioMode === 'nenhum' || !prev.cardioMode
                            ? 'moderado'
                            : prev.cardioMode,
                      }));
                    }}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                      profile.cardioMode !== 'nenhum'
                        ? 'border-[var(--accent)] bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Sim, incluir cardio
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void triggerHapticTap();
                      setProfile((prev) => ({ ...prev, cardioMode: 'nenhum' }));
                    }}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                      profile.cardioMode === 'nenhum'
                        ? 'border-[var(--accent)] bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Não incluir cardio
                  </button>
                </div>

                {profile.cardioMode !== 'nenhum' && (
                  <div className="mt-3 space-y-3 border-t border-[var(--border-subtle)] pt-3">
                    <div>
                      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Intensidade do cardio
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {(['leve', 'moderado', 'intenso', 'personalizado'] as CardioMode[]).map(
                          (mode) => {
                            const meta = CARDIO_MODE_META[mode];
                            const selected = (profile.cardioMode ?? 'moderado') === mode;
                            return (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => {
                                  void triggerHapticTap();
                                  setProfile((prev) => ({ ...prev, cardioMode: mode }));
                                }}
                                className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                                  selected
                                    ? 'border-[var(--accent)] bg-emerald-500/10'
                                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]'
                                }`}
                              >
                                <p className="text-xs font-bold text-[var(--text-primary)]">
                                  {meta.label}
                                </p>
                                <p className="mt-0.5 text-[10px] leading-snug text-[var(--text-secondary)]">
                                  {meta.description}
                                </p>
                              </button>
                            );
                          },
                        )}
                      </div>
                    </div>

                    {profile.cardioMode === 'personalizado' && (
                      <div>
                        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Duração desejada do cardio (min)
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {CUSTOM_CARDIO_MINUTE_OPTIONS.map((m) => (
                            <button
                              key={m}
                              type="button"
                              aria-label={`Cardio de ${m} min`}
                              onClick={() =>
                                setProfile((prev) => ({ ...prev, customCardioMinutes: m }))
                              }
                              className={`min-h-[38px] rounded-lg border px-2.5 text-xs font-bold cursor-pointer ${
                                (profile.customCardioMinutes ?? 25) === m
                                  ? 'border-[var(--accent)] bg-emerald-500/10 text-[var(--text-primary)]'
                                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                              }`}
                            >
                              {m} min
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Equipamentos preferidos para cardio
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {CARDIO_MODALITIES.map((mod) => {
                          const active = (profile.preferredCardioModalities ?? []).includes(mod);
                          return (
                            <button
                              key={mod}
                              type="button"
                              onClick={() => handleToggleCardioModality(mod)}
                              className={`min-h-[38px] rounded-full border px-3 text-xs font-semibold transition-all cursor-pointer ${
                                active
                                  ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
                              }`}
                            >
                              {CARDIO_MODALITY_META[mod].label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[var(--bg-surface-muted)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
                      <span className="font-bold text-[var(--text-primary)]">
                        Prévia automática:{' '}
                      </span>
                      {formatCardioSummary(smartCardioPreview)}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep(2)}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar
                </Button>
                <Button
                  type="button"
                  size="lg"
                  className="flex-1"
                  onClick={() => {
                    void triggerHapticTap();
                    setStep(4);
                  }}
                >
                  Próximo <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}

          {/* PASSO 4: PRIORIDADES MUSCULARES E PROTEÇÃO ARTICULAR */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                  4. Prioridades musculares e cuidados
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Personalize grupos que deseja desenvolver mais e proteções articulares.
                </p>
              </div>

              {/* Prioridade muscular */}
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Prioridade muscular (opcional)
                </p>
                <p className="mb-2.5 text-xs text-[var(--text-secondary)]">
                  Selecione os músculos em que deseja foco adicional nos dias compatíveis:
                </p>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(PRIORITY_MUSCLE_META) as PriorityMuscleKey[]).map((key) => {
                    const selected = (profile.priorityMuscles ?? []).includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleTogglePriorityMuscle(key)}
                        className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                          selected
                            ? 'border-[var(--accent)] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        {PRIORITY_MUSCLE_META[key].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Proteção articular */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Algum cuidado articular especial?
                </p>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {(Object.keys(JOINT_PROTECTION_META) as JointProtection[]).map((jKey) => {
                    const meta = JOINT_PROTECTION_META[jKey];
                    const selected = profile.jointProtection === jKey;
                    return (
                      <button
                        key={jKey}
                        type="button"
                        onClick={() => {
                          void triggerHapticTap();
                          setProfile((prev) => ({ ...prev, jointProtection: jKey }));
                        }}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[var(--accent)] bg-emerald-500/10 ring-2 ring-emerald-500/20'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-[var(--text-primary)]">
                            {meta.label}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {meta.detail}
                          </p>
                        </div>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                              : 'border-[var(--border-subtle)]'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Resumo antes de gerar */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4 text-xs text-[var(--text-secondary)]">
                <p className="font-extrabold text-[var(--text-primary)]">Resumo configurado</p>
                <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  <span>• Objetivo: {PLAN_GOAL_META[profile.goal].shortLabel}</span>
                  <span>• Frequência: {profile.daysPerWeek}x/semana</span>
                  <span>• Tempo: {profile.sessionMinutes} min/treino</span>
                  <span>• Nível: {DIFFICULTY_META[profile.level].label}</span>
                  <span className="col-span-2">
                    • Cardio:{' '}
                    {profile.cardioMode === 'nenhum'
                      ? 'Não incluído'
                      : CARDIO_MODE_META[profile.cardioMode ?? 'moderado'].label}
                  </span>
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep(3)}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar
                </Button>
                <Button type="button" size="lg" className="flex-1" onClick={handleGenerate}>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Gerar Meu Plano
                </Button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ==================== PRÉVIA OU PLANO ATIVO ==================== */}
      {(effectiveMode === 'preview' || effectiveMode === 'dashboard') && activePlan && (
        <div className="space-y-5">
          {/* Card Principal do Plano */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm lg:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
                {effectiveMode === 'preview' ? 'Prévia personalizada' : 'Seu plano ativo'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                ~{activePlan.estimatedMinutesPerSession} min / sessão
              </span>
            </div>

            <h2 className="mt-2.5 text-xl font-extrabold text-[var(--text-primary)] lg:text-2xl">
              {activePlan.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{activePlan.summary}</p>

            {/* Chips do perfil */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="rounded-lg bg-[var(--bg-surface-muted)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)]">
                {DIFFICULTY_META[activePlan.profile.level].label}
              </span>
              <span className="rounded-lg bg-[var(--bg-surface-muted)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)]">
                {EQUIPMENT_ACCESS_META[activePlan.profile.equipmentAccess].label}
              </span>
              {activePlan.profile.priorityMuscles &&
                activePlan.profile.priorityMuscles.length > 0 && (
                  <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    Prioridades:{' '}
                    {activePlan.profile.priorityMuscles
                      .map((m) => PRIORITY_MUSCLE_META[m].label)
                      .join(', ')}
                  </span>
                )}
            </div>

            {/* Notas estratégicas */}
            <ul className="mt-3 grid grid-cols-1 gap-1.5 border-t border-[var(--border-subtle)] pt-3 md:grid-cols-2">
              {activePlan.strategyNotes.map((note) => (
                <li
                  key={note}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]"
                >
                  <ShieldCheck
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{note}</span>
                </li>
              ))}
            </ul>

            {/* Botões de ação principais */}
            {effectiveMode === 'preview' ? (
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  size="lg"
                  className="flex-1"
                  onClick={handleApplyPreview}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Aplicar plano em Meus Treinos
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={() => {
                    void triggerHapticTap();
                    setViewMode('wizard');
                  }}
                >
                  Refazer questionário
                </Button>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  className="px-3 py-2 text-xs"
                  onClick={() => {
                    void triggerHapticTap();
                    setProfile({ ...DEFAULT_PROFILE, ...activePlan.profile });
                    setStep(1);
                    setViewMode('wizard');
                  }}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Gerar novo plano
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  className="px-3 py-2 text-xs"
                  onClick={() => {
                    void triggerHapticTap();
                    setProfile({ ...DEFAULT_PROFILE, ...activePlan.profile });
                    setStep(3);
                    setViewMode('wizard');
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Ajustar preferências
                </Button>
                {!confirmClearOpen ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    className="px-3 py-2 text-xs"
                    onClick={() => setConfirmClearOpen(true)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                    Desativar
                  </Button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="md"
                      variant="danger"
                      className="px-3 py-2 text-xs"
                      onClick={() => {
                        clearSavedPlan();
                        setConfirmClearOpen(false);
                        setViewMode('wizard');
                        setStep(1);
                      }}
                    >
                      Confirmar remoção
                    </Button>
                    <Button
                      type="button"
                      size="md"
                      variant="ghost"
                      className="px-3 py-2 text-xs"
                      onClick={() => setConfirmClearOpen(false)}
                    >
                      Cancelar
                    </Button>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Alertas de recuperação muscular */}
          {activePlan.recoveryWarnings && activePlan.recoveryWarnings.length > 0 && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-extrabold">Atenção à recuperação muscular:</p>
                  {activePlan.recoveryWarnings.map((warn) => (
                    <p key={warn}>{warn}</p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Agenda Semanal Sugerida + Reorganização */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                  Agenda Semanal Sugerida
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                <ArrowRightLeft className="h-3 w-3" aria-hidden="true" />
                Toque em 2 dias para trocar de lugar
              </span>
            </div>

            {swapSourceSlotIdx !== null && (
              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                <span>
                  Movendo{' '}
                  <strong>
                    {WEEKDAYS_FULL[swapSourceSlotIdx]?.full ??
                      activePlan.weeklySchedule[swapSourceSlotIdx]?.dayLabel}
                  </strong>{' '}
                  — selecione o novo dia de destino.
                </span>
                <button
                  type="button"
                  onClick={() => setSwapSourceSlotIdx(null)}
                  className="font-bold underline cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            )}

            <div className="no-scrollbar mt-3 overflow-x-auto pb-0.5">
              <div className="grid min-w-[300px] grid-cols-7 gap-1 sm:gap-2">
                {activePlan.weeklySchedule.map((slot, idx) => {
                  const isWorkout = slot.workoutIndex !== null;
                  const isSwapSelected = swapSourceSlotIdx === idx;
                  return (
                    <button
                      key={slot.dayLabel}
                      type="button"
                      onClick={() => handleSlotClick(idx, effectiveMode === 'preview')}
                      aria-label={`Dia ${slot.fullDayLabel ?? slot.dayLabel}: ${slot.label}`}
                      className={`flex min-h-[72px] flex-col items-center justify-center rounded-xl border p-1.5 text-center transition-all cursor-pointer sm:min-h-[82px] sm:p-2 ${
                        isSwapSelected
                          ? 'border-amber-500 bg-amber-500/15 ring-2 ring-amber-500/30'
                          : isWorkout
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-[var(--text-primary)] hover:border-emerald-500'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-muted)] hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <span className="text-[10px] font-extrabold uppercase tracking-wider sm:text-xs">
                        {slot.dayLabel}
                      </span>
                      <span className="mt-1 line-clamp-2 text-[10px] font-semibold leading-tight sm:text-xs">
                        {isWorkout ? slot.label.replace(/^Treino [A-E]\s*[—-]\s*/i, '') : 'Descanso'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Toast ao concluir sessão no plano */}
          {completedToast && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <span>{completedToast}</span>
              <button
                type="button"
                onClick={() => setCompletedToast(null)}
                className="font-bold underline cursor-pointer"
              >
                Fechar
              </button>
            </div>
          )}

          {/* Lista de Cards Diários da Semana */}
          <section className="space-y-3" aria-label="Treinos da semana">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                Treinos da Semana ({orderedWorkoutEntries.length} sessões)
              </h3>
              <span className="text-xs text-[var(--text-muted)]">
                Toque para expandir ou recolher
              </span>
            </div>

            <div className="space-y-3">
              {orderedWorkoutEntries.map((entry, listIdx) => {
                const workout = activePlan.workouts[entry.workoutIndex];
                if (!workout) return null;
                return (
                  <PlanDayCard
                    key={workout.id}
                    weekdayLabel={entry.weekdayLabel}
                    workout={workout}
                    workoutIndex={entry.workoutIndex}
                    isPreview={effectiveMode === 'preview'}
                    defaultExpanded={listIdx === 0}
                    progressMap={activePlan.planProgress?.[workout.id]}
                    onStartActiveWorkout={(wk) => {
                      startSession(wk);
                      navigate(`/treino/${wk.id}/ativo`);
                    }}
                    onEditWorkout={(workoutId) => setEditingWorkoutId(workoutId)}
                    onRegenerateDay={(wkIdx) => {
                      void triggerHapticTap();
                      if (effectiveMode === 'dashboard') {
                        regeneratePlanDay(wkIdx);
                      }
                    }}
                    onSubstituteItem={(workoutId, itemId, exerciseId) =>
                      setSubState({ workoutId, itemId, exerciseId })
                    }
                    onToggleItemCompleted={togglePlanItemCompleted}
                    onToggleSetCompleted={togglePlanSetCompleted}
                    onUpdateActualReps={updatePlanItemActualReps}
                    onUpdateCardio={updatePlanDayCardio}
                    onCompleteDayToHistory={(workoutId) => {
                      completePlanDayToHistory(workoutId);
                      setCompletedToast(
                        `${workout.name} registrado no seu histórico de treinos concluídos!`,
                      );
                    }}
                  />
                );
              })}
            </div>
          </section>

          {/* Histórico de Treinos Concluídos */}
          {effectiveMode === 'dashboard' && (
            <section
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:p-5"
              aria-label="Histórico de treinos concluídos"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                    Histórico de Treinos Concluídos
                  </h3>
                </div>
                <span className="rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-secondary)]">
                  {workoutHistory.length}
                </span>
              </div>

              {workoutHistory.length === 0 ? (
                <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
                  Ainda não há sessões concluídas. Finalize um dia pelo botão{' '}
                  <strong>Concluir sessão</strong> ou execute pelo modo guiado!
                </p>
              ) : (
                <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
                  {workoutHistory.slice(0, 6).map((record) => {
                    const dateLabel = new Date(record.completedAt).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'short',
                    });
                    return (
                      <li
                        key={record.id}
                        className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-surface-muted)] px-3 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[var(--text-primary)]">
                            {record.workoutName}
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {dateLabel} · {record.completedCount}/{record.totalCount}{' '}
                            exercícios · {record.durationMinutes} min
                          </p>
                        </div>
                        <Dumbbell className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}
        </div>
      )}

      {/* Modal de edição dos exercícios de um dia do plano */}
      <WorkoutBuilderModal
        open={editingWorkoutId !== null}
        onClose={() => setEditingWorkoutId(null)}
        editingWorkoutId={editingWorkoutId}
      />

      {/* BottomSheet de substituição de exercício */}
      <BottomSheet
        open={subState !== null}
        onClose={() => setSubState(null)}
        title="Substituir exercício"
        subtitle={
          subState && SEED_EXERCISES_BY_ID[subState.exerciseId]
            ? `Alternativas compatíveis para ${SEED_EXERCISES_BY_ID[subState.exerciseId].name}`
            : undefined
        }
      >
        <div className="space-y-2.5">
          {substituteCandidates.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              Nenhuma alternativa compatível encontrada para este exercício.
            </p>
          ) : (
            substituteCandidates.map(({ exercise: alt, alreadyInWorkout }) => (
              <div
                key={alt.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-sm font-bold text-[var(--text-primary)]">{alt.name}</p>
                    {alreadyInWorkout && (
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                        Já no dia
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    {alt.primaryMuscle} · {EQUIPMENT_META[alt.equipment].label} ·{' '}
                    {DIFFICULTY_META[alt.difficulty].label}
                  </p>
                </div>
                <Button
                  type="button"
                  size="md"
                  className="px-3 py-2 text-xs"
                  onClick={() => {
                    if (!subState) return;
                    void triggerHapticSuccess();
                    replacePlanExercise(subState.workoutId, subState.itemId, alt.id);
                    setSubState(null);
                  }}
                >
                  Trocar
                </Button>
              </div>
            ))
          )}
        </div>
      </BottomSheet>
    </div>
  );
}
