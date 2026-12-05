-- ============================================================================
-- DestravaFIT — Migration 006: Tabela user_workouts com IDs flexíveis e RLS
-- ----------------------------------------------------------------------------
-- Corrige incompatibilidade de produção no PostgreSQL/Supabase:
-- as fichas geradas pelo Meu Plano e pelo Montador de Fichas usam IDs
-- textuais determinísticos (ex.: "plan-...-day-0", "custom-..."), que eram
-- rejeitados pela coluna `workouts.id UUID` da Migration 001.
--
-- Esta migration cria `public.user_workouts` com chave composta
-- `(user_id, id TEXT)` e Row Level Security forçada (`auth.uid() = user_id`),
-- preservando 100% das tabelas existentes sem perda de dados.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_workouts (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  id TEXT NOT NULL CHECK (char_length(trim(id)) BETWEEN 1 AND 120),
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  description TEXT NOT NULL DEFAULT '',
  target_level difficulty_enum NOT NULL DEFAULT 'iniciante',
  from_plan_id TEXT,
  workout_payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, id)
);

DROP TRIGGER IF EXISTS trg_user_workouts_updated_at ON public.user_workouts;
CREATE TRIGGER trg_user_workouts_updated_at
  BEFORE UPDATE ON public.user_workouts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_user_workouts_user_updated
  ON public.user_workouts (user_id, updated_at DESC);

ALTER TABLE public.user_workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_workouts FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_workouts_own_all" ON public.user_workouts;
CREATE POLICY "user_workouts_own_all"
  ON public.user_workouts FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
