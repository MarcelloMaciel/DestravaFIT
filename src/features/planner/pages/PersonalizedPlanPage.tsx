import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Dumbbell,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { SEED_EXERCISES, SEED_EXERCISES_BY_ID } from '@/data/seedExercises';
import { DIFFICULTY_META, type Difficulty } from '@/domain/models/exercise';
import {
  EQUIPMENT_ACCESS_META,
  generatePersonalizedPlan,
  JOINT_PROTECTION_META,
  PLAN_GOAL_META,
  type EquipmentAccess,
  type GeneratedPlan,
  type JointProtection,
  type PlanGoal,
  type UserPlanProfile,
} from '@/features/planner/planGenerator';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { Button } from '@/shared/components/Button';
import { triggerHapticSuccess, triggerHapticTap } from '@/shared/platform/nativeBridge';

const DEFAULT_PROFILE: UserPlanProfile = {
  goal: 'saude_adaptacao',
  level: 'iniciante',
  daysPerWeek: 3,
  equipmentAccess: 'academia_completa',
  sessionMinutes: 45,
  jointProtection: 'nenhuma',
};

const GOALS = Object.keys(PLAN_GOAL_META) as PlanGoal[];
const LEVELS: Difficulty[] = ['iniciante', 'intermediario', 'avancado'];
const FREQUENCIES: Array<2 | 3 | 4 | 5> = [2, 3, 4, 5];
const EQUIPMENTS = Object.keys(EQUIPMENT_ACCESS_META) as EquipmentAccess[];
const DURATIONS: Array<30 | 45 | 60> = [30, 45, 60];
const JOINTS = Object.keys(JOINT_PROTECTION_META) as JointProtection[];

export function PersonalizedPlanPage() {
  const navigate = useNavigate();
  const savedPlan = useWorkoutStore((s) => s.savedPlan);
  const applyGeneratedPlan = useWorkoutStore((s) => s.applyGeneratedPlan);
  const startSession = useWorkoutStore((s) => s.startSession);

  const [mode, setMode] = useState<'dashboard' | 'wizard' | 'preview'>(() =>
    savedPlan ? 'dashboard' : 'wizard',
  );
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [profile, setProfile] = useState<UserPlanProfile>(
    () => savedPlan?.profile ?? DEFAULT_PROFILE,
  );
  const [draftPlan, setDraftPlan] = useState<GeneratedPlan | null>(null);
  const [appliedBanner, setAppliedBanner] = useState(false);

  const handleGenerate = () => {
    void triggerHapticSuccess();
    const generated = generatePersonalizedPlan(profile, SEED_EXERCISES);
    setDraftPlan(generated);
    setMode('preview');
  };

  const handleApplyPlan = () => {
    if (!draftPlan) return;
    applyGeneratedPlan(draftPlan, true);
    void triggerHapticSuccess();
    setAppliedBanner(true);
    setMode('dashboard');
    setTimeout(() => setAppliedBanner(false), 4000);
  };

  const handleStartWizard = () => {
    void triggerHapticTap();
    setProfile(savedPlan?.profile ?? DEFAULT_PROFILE);
    setStep(1);
    setMode('wizard');
  };

  const renderPlanOverview = (plan: GeneratedPlan, isPreview: boolean) => (
    <div className="space-y-4">
      {appliedBanner && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm font-bold text-emerald-800 dark:text-emerald-200"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>Plano salvo em Meus Treinos! Toque em qualquer treino abaixo para começar.</span>
        </div>
      )}

      {/* Cabeçalho do Plano */}
      <section className="rounded-3xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-xs font-extrabold text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              {isPreview ? 'Prévia do seu plano' : 'Seu plano ativo'}
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-[var(--text-primary)]">
              {plan.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{plan.summary}</p>
          </div>
        </div>

        {/* Tags resumidas do perfil */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--text-secondary)]">
            <Target className="h-3.5 w-3.5 text-[var(--accent)]" />
            {DIFFICULTY_META[plan.profile.level].label}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--text-secondary)]">
            <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
            ~{plan.estimatedMinutesPerSession} min/dia
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--text-secondary)]">
            <Dumbbell className="h-3.5 w-3.5 text-[var(--accent)]" />
            {EQUIPMENT_ACCESS_META[plan.profile.equipmentAccess].label}
          </span>
          {plan.profile.jointProtection !== 'nenhuma' && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-800 dark:text-amber-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              {JOINT_PROTECTION_META[plan.profile.jointProtection].label}
            </span>
          )}
        </div>
      </section>

      {/* Calendário Semanal Sugerido */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
          <Calendar className="h-4 w-4 text-[var(--accent)]" />
          <h3>Agenda Semanal Sugerida</h3>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {plan.weeklySchedule.map((slot) => {
            const isWorkoutDay = slot.workoutIndex !== null;
            return (
              <div
                key={slot.dayLabel}
                className={`flex flex-col items-center justify-center rounded-xl border px-1 py-2 ${
                  isWorkoutDay
                    ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
                }`}
              >
                <span className="text-[11px] font-bold">{slot.dayLabel}</span>
                <span
                  className={`mt-1 text-xs font-extrabold ${
                    isWorkoutDay ? 'text-[var(--accent)]' : 'opacity-60'
                  }`}
                >
                  {isWorkoutDay ? slot.label.replace('Treino ', '') : '—'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Explicação da estratégia */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h3 className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
          Como este plano funciona para você
        </h3>
        <ul className="mt-2 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
          {plan.strategyNotes.map((note, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Fichas geradas (Treino A, B, C...) */}
      <section className="space-y-3">
        <h3 className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
          Suas {plan.workouts.length} fichas personalizadas
        </h3>
        {plan.workouts.map((wk) => (
          <article
            key={wk.id}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-base font-extrabold text-[var(--text-primary)]">
                  {wk.name}
                </h4>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">{wk.description}</p>
              </div>
              <span className="shrink-0 rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-secondary)]">
                {wk.items.length} exerc.
              </span>
            </div>

            <ol className="mt-3 space-y-1.5 border-t border-[var(--border-subtle)]/70 pt-3">
              {wk.items.map((item, idx) => {
                const ex = SEED_EXERCISES_BY_ID[item.exerciseId];
                if (!ex) return null;
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="min-w-0 truncate font-semibold text-[var(--text-primary)]">
                      {idx + 1}. {ex.name}
                    </span>
                    <span className="shrink-0 font-bold text-[var(--accent)]">
                      {item.sets}×{item.reps} · {item.restSeconds}s
                    </span>
                  </li>
                );
              })}
            </ol>

            {!isPreview && (
              <div className="mt-3.5">
                <Button
                  variant="primary"
                  size="md"
                  haptic
                  onClick={() => {
                    startSession(wk);
                    navigate(`/treino/${wk.id}/ativo`);
                  }}
                  className="w-full"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Iniciar este treino
                </Button>
              </div>
            )}
          </article>
        ))}
      </section>

      {/* Ações do rodapé */}
      {isPreview ? (
        <div className="space-y-2 pt-2">
          <Button
            variant="primary"
            size="lg"
            haptic
            onClick={handleApplyPlan}
            className="w-full"
          >
            <CheckCircle2 className="h-5 w-5" />
            Aplicar plano em Meus Treinos
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => setMode('wizard')}
            className="w-full"
          >
            Ajustar respostas
          </Button>
        </div>
      ) : (
        <div className="pt-2">
          <Button
            variant="outline"
            size="md"
            onClick={handleStartWizard}
            className="w-full"
          >
            <RefreshCw className="h-4 w-4" />
            Refazer questionário e mudar foco
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-xl px-4 pt-4 pb-nav-safe safe-top">
      <header className="mb-5 flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Meu Plano
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Treino personalizado para o seu objetivo, nível e equipamentos
          </p>
        </div>
        {mode === 'wizard' && savedPlan && (
          <Button
            variant="ghost"
            size="md"
            onClick={() => setMode('dashboard')}
            className="shrink-0 whitespace-nowrap"
          >
            Ver atual
          </Button>
        )}
      </header>

      {mode === 'dashboard' && savedPlan && renderPlanOverview(savedPlan, false)}
      {mode === 'preview' && draftPlan && renderPlanOverview(draftPlan, true)}

      {mode === 'wizard' && (
        <div className="space-y-5">
          {/* Indicador de progresso 4 passos */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
              <span>Passo {step} de 4</span>
              <span>{Math.round((step / 4) * 100)}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>
          </div>

          {/* PASSO 1: Foco Principal */}
          {step === 1 && (
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                1. Qual é o seu foco principal hoje?
              </h2>
              <div className="space-y-2.5">
                {GOALS.map((goalKey) => {
                  const meta = PLAN_GOAL_META[goalKey];
                  const selected = profile.goal === goalKey;
                  return (
                    <button
                      key={goalKey}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        void triggerHapticTap();
                        setProfile((prev) => ({ ...prev, goal: goalKey }));
                      }}
                      className={`flex min-h-[68px] w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)]/12 ring-2 ring-[var(--accent)]/30'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-[var(--text-primary)]">
                            {meta.label}
                          </span>
                          <span className="rounded-full bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                            {meta.badge}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                          {meta.description}
                        </p>
                      </div>
                      <span
                        className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                            : 'border-[var(--border-strong)]'
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* PASSO 2: Nível + Dias por semana */}
          {step === 2 && (
            <section className="space-y-5">
              <div className="space-y-2.5">
                <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                  2. Qual é o seu nível atual?
                </h2>
                <div className="grid grid-cols-1 gap-2">
                  {LEVELS.map((lvl) => {
                    const selected = profile.level === lvl;
                    const desc =
                      lvl === 'iniciante'
                        ? 'Começando agora ou parado há meses — movimentos simples e seguros.'
                        : lvl === 'intermediario'
                          ? 'Treina há alguns meses e já conhece os exercícios básicos.'
                          : 'Treina regularmente e busca maior volume e desafios.';
                    return (
                      <button
                        key={lvl}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          void triggerHapticTap();
                          setProfile((prev) => ({ ...prev, level: lvl }));
                        }}
                        className={`flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border p-3.5 text-left cursor-pointer ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)]/12 ring-2 ring-[var(--accent)]/30'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-extrabold text-[var(--text-primary)]">
                            {DIFFICULTY_META[lvl].label}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-muted)]">{desc}</p>
                        </div>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                            selected
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                              : 'border-[var(--border-strong)]'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                  Quantos dias por semana você quer treinar?
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {FREQUENCIES.map((days) => {
                    const selected = profile.daysPerWeek === days;
                    return (
                      <button
                        key={days}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          void triggerHapticTap();
                          setProfile((prev) => ({ ...prev, daysPerWeek: days }));
                        }}
                        className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl border font-extrabold cursor-pointer ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="text-lg">{days}x</span>
                        <span className="text-[11px] font-semibold opacity-85">semana</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* PASSO 3: Equipamentos + Tempo */}
          {step === 3 && (
            <section className="space-y-5">
              <div className="space-y-2.5">
                <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                  3. Onde e com o que você vai treinar?
                </h2>
                <div className="space-y-2">
                  {EQUIPMENTS.map((eqKey) => {
                    const meta = EQUIPMENT_ACCESS_META[eqKey];
                    const selected = profile.equipmentAccess === eqKey;
                    return (
                      <button
                        key={eqKey}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          void triggerHapticTap();
                          setProfile((prev) => ({ ...prev, equipmentAccess: eqKey }));
                        }}
                        className={`flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left cursor-pointer ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)]/12 ring-2 ring-[var(--accent)]/30'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-extrabold text-[var(--text-primary)]">
                            {meta.label}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                            {meta.description}
                          </p>
                        </div>
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                            selected
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                              : 'border-[var(--border-strong)]'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                  Quanto tempo disponível por treino?
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {DURATIONS.map((mins) => {
                    const selected = profile.sessionMinutes === mins;
                    const countLabel =
                      mins === 30 ? '4 exerc.' : mins === 45 ? '6 exerc.' : '7 exerc.';
                    return (
                      <button
                        key={mins}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          void triggerHapticTap();
                          setProfile((prev) => ({ ...prev, sessionMinutes: mins }));
                        }}
                        className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl border font-extrabold cursor-pointer ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="text-base">{mins} min</span>
                        <span className="text-[11px] font-semibold opacity-85">{countLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* PASSO 4: Proteção Articular */}
          {step === 4 && (
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                4. Algum cuidado articular especial?
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Opcional: ajustamos a seleção de exercícios para evitar sobrecarga na região
                escolhida.
              </p>
              <div className="space-y-2.5">
                {JOINTS.map((jointKey) => {
                  const meta = JOINT_PROTECTION_META[jointKey];
                  const selected = profile.jointProtection === jointKey;
                  return (
                    <button
                      key={jointKey}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        void triggerHapticTap();
                        setProfile((prev) => ({ ...prev, jointProtection: jointKey }));
                      }}
                      className={`flex min-h-[62px] w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left cursor-pointer ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)]/12 ring-2 ring-[var(--accent)]/30'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-extrabold text-[var(--text-primary)]">
                          {meta.label}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">{meta.detail}</p>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                            : 'border-[var(--border-strong)]'
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Controles de Navegação do Wizard */}
          <div className="flex gap-2.5 pt-2">
            {step > 1 && (
              <Button
                variant="outline"
                size="lg"
                onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
                className="shrink-0 whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                Voltar
              </Button>
            )}

            {step < 4 ? (
              <Button
                variant="primary"
                size="lg"
                haptic
                onClick={() => setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4)}
                className="flex-1 whitespace-nowrap"
              >
                Próximo
                <ChevronRight className="h-5 w-5 shrink-0" />
              </Button>
            ) : (
              <Button
                variant="primary"
                size="lg"
                haptic
                onClick={handleGenerate}
                className="flex-1 whitespace-nowrap"
              >
                <Sparkles className="h-5 w-5 shrink-0" />
                Gerar Meu Plano
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
