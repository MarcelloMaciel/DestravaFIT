-- ============================================================================
-- Academia Blindão — Schema Inicial (PostgreSQL / Supabase)
-- Inclui: catálogo de exercícios com busca tolerante a apelidos/acentos,
-- fichas prontas e personalizadas, sessões de treino e RLS completo.
-- ============================================================================

-- Extensões para UUID e busca fuzzy tolerante a acentos/erros de digitação
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Enums do domínio
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'muscle_group_enum') THEN
    CREATE TYPE muscle_group_enum AS ENUM (
      'peito',
      'costas',
      'pernas',
      'ombros',
      'bracos',
      'abdomen'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'equipment_enum') THEN
    CREATE TYPE equipment_enum AS ENUM (
      'peso_corporal',
      'halteres',
      'maquinas',
      'barra'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'media_type_enum') THEN
    CREATE TYPE media_type_enum AS ENUM (
      'video',
      'gif',
      'image'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'difficulty_enum') THEN
    CREATE TYPE difficulty_enum AS ENUM (
      'iniciante',
      'intermediario',
      'avancado'
    );
  END IF;
END
$$;

-- Função auxiliar imutável para unaccent em colunas/índices
CREATE OR REPLACE FUNCTION public.immutable_unaccent(input_text TEXT)
RETURNS TEXT
LANGUAGE SQL
IMMUTABLE PARALLEL SAFE STRICT
AS $$
  SELECT public.unaccent('public.unaccent', input_text);
$$;

-- Trigger genérico para atualizar updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 1. TABELA DE EXERCÍCIOS (Catálogo Visual)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  popular_names TEXT[] NOT NULL DEFAULT '{}',
  muscle_group muscle_group_enum NOT NULL,
  primary_muscle TEXT NOT NULL,
  secondary_muscles TEXT[] NOT NULL DEFAULT '{}',
  equipment equipment_enum NOT NULL,
  difficulty difficulty_enum NOT NULL DEFAULT 'iniciante',

  -- Estratégia flexível de mídia (3 cenários + prompt para pipeline de IA)
  media_url TEXT NOT NULL,
  media_url_fallback TEXT,
  thumbnail_url TEXT NOT NULL,
  media_type media_type_enum NOT NULL DEFAULT 'video',
  aspect_ratio TEXT NOT NULL DEFAULT '4/3',
  fallback_prompt TEXT NOT NULL,

  -- Guia rápido de execução (escaneável em 5 segundos)
  starting_position TEXT NOT NULL,
  movement_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  common_mistakes JSONB NOT NULL DEFAULT '[]'::jsonb,
  breathing_tip TEXT NOT NULL,

  -- Texto normalizado para busca instantânea tolerante a nomes populares
  search_document TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT movement_steps_is_array CHECK (jsonb_typeof(movement_steps) = 'array'),
  CONSTRAINT common_mistakes_is_array CHECK (jsonb_typeof(common_mistakes) = 'array')
);

CREATE OR REPLACE FUNCTION public.sync_exercise_search_document()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.search_document := LOWER(
    public.immutable_unaccent(
      COALESCE(NEW.name, '') || ' ' ||
      COALESCE(array_to_string(NEW.popular_names, ' '), '') || ' ' ||
      COALESCE(NEW.primary_muscle, '') || ' ' ||
      COALESCE(NEW.muscle_group::TEXT, '') || ' ' ||
      COALESCE(NEW.equipment::TEXT, '')
    )
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_exercises_search_doc ON public.exercises;
CREATE TRIGGER trg_exercises_search_doc
  BEFORE INSERT OR UPDATE ON public.exercises
  FOR EACH ROW EXECUTE FUNCTION public.sync_exercise_search_document();

DROP TRIGGER IF EXISTS trg_exercises_updated_at ON public.exercises;
CREATE TRIGGER trg_exercises_updated_at
  BEFORE UPDATE ON public.exercises
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Índices para filtros e busca tolerante a erros/apelidos
CREATE INDEX IF NOT EXISTS idx_exercises_muscle_group ON public.exercises (muscle_group);
CREATE INDEX IF NOT EXISTS idx_exercises_equipment ON public.exercises (equipment);
CREATE INDEX IF NOT EXISTS idx_exercises_search_trgm
  ON public.exercises USING GIN (search_document gin_trgm_ops);

-- ============================================================================
-- 2. TABELA DE FICHAS DE TREINO (Prontas do Sistema + Personalizadas)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  is_template BOOLEAN NOT NULL DEFAULT FALSE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  target_level difficulty_enum NOT NULL DEFAULT 'iniciante',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT template_has_no_owner CHECK (
    (is_template = TRUE AND user_id IS NULL) OR
    (is_template = FALSE AND user_id IS NOT NULL)
  )
);

DROP TRIGGER IF EXISTS trg_workouts_updated_at ON public.workouts;
CREATE TRIGGER trg_workouts_updated_at
  BEFORE UPDATE ON public.workouts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_workouts_user_id ON public.workouts (user_id);
CREATE INDEX IF NOT EXISTS idx_workouts_is_template ON public.workouts (is_template);

-- ============================================================================
-- 3. ITENS DE CADA FICHA DE TREINO
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.workout_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_id UUID NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES public.exercises(id) ON DELETE CASCADE,
  position INT NOT NULL DEFAULT 0,
  sets INT NOT NULL DEFAULT 3 CHECK (sets > 0 AND sets <= 20),
  reps TEXT NOT NULL DEFAULT '12',
  rest_seconds INT NOT NULL DEFAULT 60 CHECK (rest_seconds >= 15 AND rest_seconds <= 600),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workout_exercises_workout_pos
  ON public.workout_exercises (workout_id, position);

-- ============================================================================
-- 4. SESSÕES DE TREINO (Histórico e Checklist Ativo)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workout_id UUID REFERENCES public.workouts(id) ON DELETE SET NULL,
  workout_name_snapshot TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  completed_item_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workout_sessions_user ON public.workout_sessions (user_id, started_at DESC);

-- ============================================================================
-- 5. FUNÇÃO RPC DE BUSCA INSTANTÂNEA TOLERANTE
-- ============================================================================
CREATE OR REPLACE FUNCTION public.search_exercises(
  search_query TEXT DEFAULT '',
  filter_muscle muscle_group_enum DEFAULT NULL,
  filter_equipment equipment_enum DEFAULT NULL
)
RETURNS SETOF public.exercises
LANGUAGE SQL
STABLE
AS $$
  WITH normalized AS (
    SELECT TRIM(LOWER(public.immutable_unaccent(COALESCE(search_query, '')))) AS q
  )
  SELECT e.*
  FROM public.exercises e, normalized n
  WHERE e.is_active = TRUE
    AND (filter_muscle IS NULL OR e.muscle_group = filter_muscle)
    AND (filter_equipment IS NULL OR e.equipment = filter_equipment)
    AND (
      n.q = ''
      OR e.search_document LIKE '%' || n.q || '%'
      OR similarity(e.search_document, n.q) > 0.18
    )
  ORDER BY
    CASE WHEN n.q = '' THEN 0
         WHEN LOWER(public.immutable_unaccent(e.name)) LIKE n.q || '%' THEN 1
         WHEN e.search_document LIKE '%' || n.q || '%' THEN 2
         ELSE 3
    END,
    similarity(e.search_document, n.q) DESC,
    e.name ASC;
$$;

-- ============================================================================
-- 6. ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;

-- Catálogo de exercícios: leitura pública para todos
DROP POLICY IF EXISTS "Catálogo público de exercícios" ON public.exercises;
CREATE POLICY "Catálogo público de exercícios"
  ON public.exercises FOR SELECT
  USING (is_active = TRUE);

-- Fichas: leitura pública de templates + CRUD privado para dono
DROP POLICY IF EXISTS "Ler templates e próprios treinos" ON public.workouts;
CREATE POLICY "Ler templates e próprios treinos"
  ON public.workouts FOR SELECT
  USING (is_template = TRUE OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Criar próprios treinos" ON public.workouts;
CREATE POLICY "Criar próprios treinos"
  ON public.workouts FOR INSERT
  WITH CHECK (is_template = FALSE AND auth.uid() = user_id);

DROP POLICY IF EXISTS "Atualizar próprios treinos" ON public.workouts;
CREATE POLICY "Atualizar próprios treinos"
  ON public.workouts FOR UPDATE
  USING (is_template = FALSE AND auth.uid() = user_id)
  WITH CHECK (is_template = FALSE AND auth.uid() = user_id);

DROP POLICY IF EXISTS "Excluir próprios treinos" ON public.workouts;
CREATE POLICY "Excluir próprios treinos"
  ON public.workouts FOR DELETE
  USING (is_template = FALSE AND auth.uid() = user_id);

-- Itens de ficha herdam permissão da ficha pai
DROP POLICY IF EXISTS "Ler itens de templates ou próprios treinos" ON public.workout_exercises;
CREATE POLICY "Ler itens de templates ou próprios treinos"
  ON public.workout_exercises FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.workouts w
      WHERE w.id = workout_exercises.workout_id
        AND (w.is_template = TRUE OR w.user_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Gerenciar itens dos próprios treinos" ON public.workout_exercises;
CREATE POLICY "Gerenciar itens dos próprios treinos"
  ON public.workout_exercises FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.workouts w
      WHERE w.id = workout_exercises.workout_id
        AND w.is_template = FALSE
        AND w.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.workouts w
      WHERE w.id = workout_exercises.workout_id
        AND w.is_template = FALSE
        AND w.user_id = auth.uid()
    )
  );

-- Sessões de treino: estritamente privadas do usuário
DROP POLICY IF EXISTS "Gerenciar próprias sessões" ON public.workout_sessions;
CREATE POLICY "Gerenciar próprias sessões"
  ON public.workout_sessions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
