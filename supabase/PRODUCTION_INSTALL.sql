-- ============================================================================
-- DestravaFIT — Instalação Única de Produção (Supabase Auth + PostgreSQL RLS)
-- ----------------------------------------------------------------------------
-- Cole e execute este arquivo inteiro no SQL Editor do seu projeto Supabase.
-- Idempotente (pode ser reexecutado com segurança sem apagar dados existentes).
-- Garante isolamento estrito por conta (`auth.uid() = user_id`) com
-- FORCE ROW LEVEL SECURITY em todas as tabelas particulares.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'difficulty_enum') THEN
    CREATE TYPE difficulty_enum AS ENUM (
      'iniciante',
      'intermediario',
      'avancado'
    );
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. PERFIL E CONFIGURAÇÕES INDIVIDUAIS
CREATE TABLE IF NOT EXISTS public.user_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  email TEXT NOT NULL,
  fitness_goal TEXT NOT NULL DEFAULT 'hipertrofia',
  experience_level difficulty_enum NOT NULL DEFAULT 'iniciante',
  priority_muscles TEXT[] NOT NULL DEFAULT '{}',
  preferences JSONB NOT NULL DEFAULT '{"theme":"light","restTimerSound":true,"safetyNoticeAccepted":false}'::jsonb,
  terms_accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_user_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER trg_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_profiles (user_id, full_name, email, terms_accepted_at)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''), split_part(COALESCE(NEW.email, 'Atleta'), '@', 1)),
    LOWER(COALESCE(NEW.email, '')),
    NOW()
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- 2. MEU PLANO PERSONALIZADO
CREATE TABLE IF NOT EXISTS public.user_plans (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL,
  plan_name TEXT NOT NULL DEFAULT '',
  goal TEXT NOT NULL DEFAULT 'hipertrofia',
  experience_level difficulty_enum NOT NULL DEFAULT 'iniciante',
  days_per_week INT NOT NULL DEFAULT 3 CHECK (days_per_week BETWEEN 2 AND 5),
  minutes_per_session INT NOT NULL DEFAULT 45 CHECK (minutes_per_session BETWEEN 20 AND 120),
  split_label TEXT NOT NULL DEFAULT '',
  plan_data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_user_plans_updated_at ON public.user_plans;
CREATE TRIGGER trg_user_plans_updated_at
  BEFORE UPDATE ON public.user_plans
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 3. HISTÓRICO DE ALTERAÇÕES DO PLANO
CREATE TABLE IF NOT EXISTS public.user_plan_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL,
  change_type TEXT NOT NULL,
  summary TEXT NOT NULL,
  snapshot JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_plan_history_user
  ON public.user_plan_history (user_id, created_at DESC);

-- 4. FICHAS DE TREINO PERSONALIZADAS E DO PLANO (IDs textuais flexíveis)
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

-- 5. HISTÓRICO DE TREINOS CONCLUÍDOS
CREATE TABLE IF NOT EXISTS public.workout_history (
  id TEXT NOT NULL CHECK (char_length(trim(id)) BETWEEN 1 AND 120),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workout_id TEXT NOT NULL,
  workout_name TEXT NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  duration_minutes INT NOT NULL DEFAULT 30 CHECK (duration_minutes >= 1),
  completed_count INT NOT NULL DEFAULT 0 CHECK (completed_count >= 0),
  total_count INT NOT NULL DEFAULT 0 CHECK (total_count >= 0),
  exercises_performed JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, id)
);

CREATE INDEX IF NOT EXISTS idx_workout_history_user
  ON public.workout_history (user_id, completed_at DESC);

-- 6. EXERCÍCIOS FAVORITOS POR CONTA
CREATE TABLE IF NOT EXISTS public.user_favorites (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, exercise_id)
);

-- 7. CARGAS REGISTRADAS POR EXERCÍCIO E CONTA
CREATE TABLE IF NOT EXISTS public.user_exercise_weights (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL,
  weight_label TEXT NOT NULL CHECK (char_length(weight_label) <= 24),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, exercise_id)
);

-- 8. HISTÓRICO DE ATIVIDADES DA CONTA
CREATE TABLE IF NOT EXISTS public.user_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  summary TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_activity_log_user
  ON public.user_activity_log (user_id, created_at DESC);

-- ============================================================================
-- 9. ROW LEVEL SECURITY (RLS) FORÇADA + PRINCÍPIO DO MENOR PRIVILÉGIO
-- ============================================================================
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles FORCE ROW LEVEL SECURITY;

ALTER TABLE public.user_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_plans FORCE ROW LEVEL SECURITY;

ALTER TABLE public.user_plan_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_plan_history FORCE ROW LEVEL SECURITY;

ALTER TABLE public.user_workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_workouts FORCE ROW LEVEL SECURITY;

ALTER TABLE public.workout_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_history FORCE ROW LEVEL SECURITY;

ALTER TABLE public.user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_favorites FORCE ROW LEVEL SECURITY;

ALTER TABLE public.user_exercise_weights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_exercise_weights FORCE ROW LEVEL SECURITY;

ALTER TABLE public.user_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_activity_log FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.user_profiles FROM anon;
REVOKE ALL ON TABLE public.user_plans FROM anon;
REVOKE ALL ON TABLE public.user_plan_history FROM anon;
REVOKE ALL ON TABLE public.user_workouts FROM anon;
REVOKE ALL ON TABLE public.workout_history FROM anon;
REVOKE ALL ON TABLE public.user_favorites FROM anon;
REVOKE ALL ON TABLE public.user_exercise_weights FROM anon;
REVOKE ALL ON TABLE public.user_activity_log FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_plans TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_plan_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_workouts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.workout_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_favorites TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_exercise_weights TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_activity_log TO authenticated;

DROP POLICY IF EXISTS "user_profiles_own_all" ON public.user_profiles;
CREATE POLICY "user_profiles_own_all"
  ON public.user_profiles FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_plans_own_all" ON public.user_plans;
CREATE POLICY "user_plans_own_all"
  ON public.user_plans FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_plan_history_own_all" ON public.user_plan_history;
CREATE POLICY "user_plan_history_own_all"
  ON public.user_plan_history FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_workouts_own_all" ON public.user_workouts;
CREATE POLICY "user_workouts_own_all"
  ON public.user_workouts FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "workout_history_own_all" ON public.workout_history;
CREATE POLICY "workout_history_own_all"
  ON public.workout_history FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_favorites_own_all" ON public.user_favorites;
CREATE POLICY "user_favorites_own_all"
  ON public.user_favorites FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_exercise_weights_own_all" ON public.user_exercise_weights;
CREATE POLICY "user_exercise_weights_own_all"
  ON public.user_exercise_weights FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_activity_log_own_all" ON public.user_activity_log;
CREATE POLICY "user_activity_log_own_all"
  ON public.user_activity_log FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
