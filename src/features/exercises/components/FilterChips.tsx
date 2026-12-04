import {
  EQUIPMENTS,
  EQUIPMENT_META,
  MUSCLE_GROUPS,
  MUSCLE_GROUP_META,
  type Equipment,
  type MuscleGroup,
} from '@/domain/models/exercise';
import { triggerHapticTap } from '@/shared/platform/nativeBridge';

interface FilterChipsProps {
  selectedMuscle: MuscleGroup | null;
  onSelectMuscle: (muscle: MuscleGroup | null) => void;
  selectedEquipment: Equipment | null;
  onSelectEquipment: (equipment: Equipment | null) => void;
}

export function FilterChips({
  selectedMuscle,
  onSelectMuscle,
  selectedEquipment,
  onSelectEquipment,
}: FilterChipsProps) {
  const chipClass = (active: boolean) =>
    `min-h-[44px] shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-all active:scale-[0.97] cursor-pointer ${
      active
        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] shadow-xs'
        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
    }`;

  return (
    <div className="space-y-2.5">
      {/* Filtro por Grupo Muscular */}
      <div>
        <p className="mb-1.5 text-xs font-bold tracking-wide uppercase text-[var(--text-muted)]">
          Grupo Muscular
        </p>
        <div
          role="group"
          aria-label="Filtrar por grupo muscular"
          className="no-scrollbar flex gap-2 overflow-x-auto pr-4 pb-1 sm:flex-wrap"
        >
          <button
            type="button"
            aria-pressed={selectedMuscle === null}
            onClick={() => {
              void triggerHapticTap();
              onSelectMuscle(null);
            }}
            className={chipClass(selectedMuscle === null)}
          >
            Todos
          </button>
          {MUSCLE_GROUPS.map((group) => {
            const active = selectedMuscle === group;
            return (
              <button
                key={group}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  void triggerHapticTap();
                  onSelectMuscle(active ? null : group);
                }}
                className={chipClass(active)}
              >
                {MUSCLE_GROUP_META[group].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtro por Equipamento */}
      <div>
        <p className="mb-1.5 text-xs font-bold tracking-wide uppercase text-[var(--text-muted)]">
          Equipamento
        </p>
        <div
          role="group"
          aria-label="Filtrar por equipamento"
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            aria-pressed={selectedEquipment === null}
            onClick={() => {
              void triggerHapticTap();
              onSelectEquipment(null);
            }}
            className={chipClass(selectedEquipment === null)}
          >
            Todos
          </button>
          {EQUIPMENTS.map((eq) => {
            const active = selectedEquipment === eq;
            return (
              <button
                key={eq}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  void triggerHapticTap();
                  onSelectEquipment(active ? null : eq);
                }}
                className={chipClass(active)}
              >
                {EQUIPMENT_META[eq].label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
