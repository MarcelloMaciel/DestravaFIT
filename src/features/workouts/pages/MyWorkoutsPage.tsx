import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Copy,
  Download,
  Flame,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { SEED_EXERCISES_BY_ID } from '@/data/seedExercises';
import { TEMPLATE_WORKOUTS } from '@/data/seedWorkouts';
import type { Workout } from '@/domain/models/workout';
import { WorkoutBuilderModal } from '@/features/workouts/components/WorkoutBuilderModal';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Button } from '@/shared/components/Button';
import { triggerHapticSuccess, triggerHapticTap } from '@/shared/platform/nativeBridge';

export function MyWorkoutsPage() {
  const navigate = useNavigate();
  const userWorkouts = useWorkoutStore((s) => s.userWorkouts);
  const savedPlan = useWorkoutStore((s) => s.savedPlan);
  const workoutHistory = useWorkoutStore((s) => s.workoutHistory);

  const startSession = useWorkoutStore((s) => s.startSession);
  const cloneTemplate = useWorkoutStore((s) => s.cloneTemplate);
  const deleteWorkout = useWorkoutStore((s) => s.deleteWorkout);
  const exportBackupJson = useWorkoutStore((s) => s.exportBackupJson);
  const importBackupJson = useWorkoutStore((s) => s.importBackupJson);

  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [backupOpen, setBackupOpen] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleStartWorkout = (workout: Workout) => {
    void triggerHapticTap();
    startSession(workout);
    navigate(`/treino/${workout.id}/ativo`);
  };

  const handleCreateNew = () => {
    setEditingId(null);
    setBuilderOpen(true);
  };

  const handleEdit = (id: string) => {
    setEditingId(id);
    setBuilderOpen(true);
  };

  const handleCloneTemplate = (templateId: string) => {
    const cloned = cloneTemplate(templateId);
    if (cloned) {
      setEditingId(cloned.id);
      setBuilderOpen(true);
    }
  };

  const handleDownloadBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `destravafit-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    void triggerHapticSuccess();
    setBackupFeedback('Backup baixado com sucesso!');
  };

  const handleImportFile = async (file: File) => {
    const MAX_BACKUP_BYTES = 2 * 1024 * 1024; // 2 MB
    if (file.size > MAX_BACKUP_BYTES) {
      setBackupFeedback('O arquivo de backup excede o limite máximo de 2 MB.');
      return;
    }
    if (!file.name.toLowerCase().endsWith('.json') && file.type && file.type !== 'application/json') {
      setBackupFeedback('Selecione um arquivo de backup válido no formato .json.');
      return;
    }
    const text = await file.text();
    const res = importBackupJson(text);
    setBackupFeedback(res.message);
    if (res.ok) {
      void triggerHapticSuccess();
    }
  };

  const renderExercisePreview = (workout: Workout) => {
    const names = workout.items
      .slice(0, 3)
      .map((i) => SEED_EXERCISES_BY_ID[i.exerciseId]?.name)
      .filter(Boolean);
    const extra = workout.items.length - names.length;
    return `${names.join(' · ')}${extra > 0 ? ` +${extra}` : ''}`;
  };

  const lastSession = workoutHistory[0];

  return (
    <div className="mx-auto w-full max-w-6xl pt-4 pb-nav-safe safe-x lg:pt-6">
      {/* Cabeçalho */}
      <header className="mb-5 flex items-center justify-between gap-3 lg:mb-6">
        <div className="min-w-0">
          <h1 className="fluid-page-title font-extrabold tracking-tight text-[var(--text-primary)]">
            Meus Treinos
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Monte fichas A, B, C ou siga seu plano
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          haptic
          onClick={handleCreateNew}
          className="shrink-0 whitespace-nowrap"
        >
          <Plus className="h-5 w-5 shrink-0" />
          Nova ficha
        </Button>
      </header>

      {/* Card rápido: Plano Personalizado + Consistência */}
      <section
        className={`mb-6 grid grid-cols-1 gap-2.5 lg:gap-3.5 ${
          workoutHistory.length > 0 && lastSession ? 'md:grid-cols-2' : ''
        }`}
      >
        <Link
          to="/plano"
          className="flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] px-4 py-3 shadow-xs transition-colors hover:border-[var(--accent)]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[var(--text-primary)]">
                {savedPlan ? savedPlan.title : 'Gerar Plano Personalizado por Foco'}
              </p>
              <p className="truncate text-xs text-[var(--text-muted)]">
                {savedPlan
                  ? 'Ver agenda semanal ou ajustar seu objetivo'
                  : 'Montamos suas fichas conforme objetivo, dias e equipamentos'}
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[var(--accent)]" />
        </Link>

        {workoutHistory.length > 0 && lastSession && (
          <div className="flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Flame className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[var(--text-primary)]">
                  {workoutHistory.length}{' '}
                  {workoutHistory.length === 1 ? 'treino concluído' : 'treinos concluídos'}
                </p>
                <p className="truncate text-xs text-[var(--text-muted)]">
                  Último: {lastSession.workoutName} ({lastSession.durationMinutes} min)
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Seção 1: Minhas Fichas Personalizadas */}
      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
            Minhas Fichas ({userWorkouts.length})
          </h2>
          <button
            type="button"
            onClick={() => {
              setBackupFeedback(null);
              setBackupOpen(true);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Backup
          </button>
        </div>

        {userWorkouts.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 lg:gap-4">
            {userWorkouts.map((wk) => (
              <article
                key={wk.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {wk.fromPlanId && (
                      <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-[10px] font-extrabold text-[var(--accent)]">
                        <Sparkles className="h-3 w-3" />
                        Do Meu Plano
                      </span>
                    )}
                    <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                      {wk.name}
                    </h3>
                    {wk.description && (
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {wk.description}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs font-medium text-[var(--text-secondary)]">
                      {wk.items.length} exercício(s)
                      {wk.items.length > 0 ? ` · ${renderExercisePreview(wk)}` : ''}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Excluir ${wk.name}`}
                      onClick={() => deleteWorkout(wk.id)}
                      className="text-rose-600 dark:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button
                    variant="primary"
                    size="md"
                    haptic
                    disabled={wk.items.length === 0}
                    onClick={() => handleStartWorkout(wk)}
                    className="flex-1"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Iniciar Modo Treino
                  </Button>
                  <Button variant="outline" size="md" onClick={() => handleEdit(wk.id)}>
                    Editar
                  </Button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-center">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              Nenhuma ficha personalizada ainda
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Crie sua ficha do zero, use o gerador de Plano Personalizado acima ou
              duplique um treino pronto abaixo.
            </p>
            <Button variant="primary" size="md" onClick={handleCreateNew} className="mt-3.5">
              <Plus className="h-4 w-4" />
              Criar minha primeira ficha
            </Button>
          </div>
        )}
      </section>

      {/* Seção 2: Treinos Prontos para Iniciantes */}
      <section>
        <div className="mb-3 flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-muted)]">
            Treinos Prontos para Iniciantes
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 lg:gap-4">
          {TEMPLATE_WORKOUTS.map((tpl) => (
            <article
              key={tpl.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                    Iniciante · {tpl.items.length} exercícios
                  </span>
                  <h3 className="mt-1.5 text-base font-extrabold text-[var(--text-primary)]">
                    {tpl.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                    {tpl.description}
                  </p>
                  <p className="mt-2 text-xs font-medium text-[var(--text-secondary)]">
                    {renderExercisePreview(tpl)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Button
                  variant="primary"
                  size="md"
                  haptic
                  onClick={() => handleStartWorkout(tpl)}
                  className="flex-1"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Treinar agora
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => handleCloneTemplate(tpl.id)}
                >
                  <Copy className="h-4 w-4" />
                  Personalizar
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Modal de Montagem / Edição de Ficha */}
      {builderOpen && (
        <WorkoutBuilderModal
          key={editingId ?? 'new-workout'}
          open={builderOpen}
          onClose={() => setBuilderOpen(false)}
          editingWorkoutId={editingId}
        />
      )}

      {/* Bottom Sheet de Backup / Restauração (Portabilidade entre dispositivos e proteção Safari) */}
      <BottomSheet
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        title="Backup e Restauração"
        subtitle="Salve suas fichas, cargas, favoritos e plano sem precisar de conta"
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Seus dados ficam salvos localmente no aparelho. Faça um backup em JSON sempre
            que quiser transferir seus treinos para outro celular ou garantir segurança extra.
          </p>

          {backupFeedback && (
            <p
              role="status"
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-bold text-emerald-800 dark:text-emerald-200"
            >
              {backupFeedback}
            </p>
          )}

          <div className="space-y-2.5">
            <Button
              variant="primary"
              size="lg"
              onClick={handleDownloadBackup}
              className="w-full"
            >
              <Download className="h-5 w-5" />
              Exportar backup (.json)
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImportFile(file);
                e.target.value = '';
              }}
            />

            <Button
              variant="outline"
              size="lg"
              onClick={() => fileInputRef.current?.click()}
              className="w-full"
            >
              <Upload className="h-5 w-5" />
              Restaurar de arquivo (.json)
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
