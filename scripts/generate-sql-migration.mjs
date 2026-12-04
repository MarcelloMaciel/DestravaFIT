import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

function loadTsExports(relPath) {
  const fullPath = path.join(process.cwd(), relPath);
  const rawTs = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(rawTs, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;

  const mod = { exports: {} };
  const fakeRequire = (id) => {
    if (id === 'zod') {
      const chain = () =>
        new Proxy(() => chain(), {
          get: () => () => chain(),
          apply: () => chain(),
        });
      return { z: new Proxy({}, { get: () => () => chain() }) };
    }
    return {};
  };
  new Function('exports', 'module', 'require', transpiled)(mod.exports, mod, fakeRequire);
  return mod.exports;
}

const sqlStr = (s) => `'${String(s).replace(/'/g, "''")}'`;
const sqlArr = (arr) =>
  arr && arr.length > 0 ? `ARRAY[${arr.map(sqlStr).join(', ')}]` : `'{}'::text[]`;
const sqlJson = (val) => `${sqlStr(JSON.stringify(val))}::jsonb`;

function generateMigration004() {
  const { EXERCISE_CATEGORY_META } = loadTsExports('src/domain/models/exercise.ts');
  const { EXISTING_EXERCISES_ENRICHMENT } = loadTsExports('src/data/existingExerciseEnrichment.ts');
  const { NEW_30_EXERCISES } = loadTsExports('src/data/seedExercisesNew30.ts');

  const outPath = path.join(
    process.cwd(),
    'supabase',
    'migrations',
    '004_categories_and_30_exercises.sql',
  );

  const categoryRows = Object.values(EXERCISE_CATEGORY_META).map(
    (cat, idx) => `(
  ${sqlStr(cat.code)}::exercise_category_enum,
  ${sqlStr(cat.title)},
  ${sqlStr(cat.functionDescription)},
  ${sqlJson(
    cat.muscles.map((m) => ({
      id: m.id,
      name: m.name,
      function_description: m.functionDescription,
    })),
  )},
  ${idx + 1}
)`,
  );

  const updateExistingStatements = Object.entries(EXISTING_EXERCISES_ENRICHMENT).map(
    ([slug, info]) => `UPDATE public.exercises
SET
  category = ${sqlStr(info.category)}::exercise_category_enum,
  specific_muscles = ${sqlArr(info.specificMuscles)},
  function_objective = ${sqlStr(info.functionObjective)},
  recommended_sets = ${Number(info.recommendedSets ?? 3)},
  recommended_reps = ${sqlStr(info.recommendedReps ?? '10-12')}
WHERE slug = ${sqlStr(slug)};`,
  );

  const newRows = NEW_30_EXERCISES.map(
    (e) => `(
  ${sqlStr(e.id)},
  ${sqlStr(e.slug)},
  ${sqlStr(e.name)},
  ${sqlArr(e.popularNames)},
  ${sqlStr(e.muscleGroup)},
  ${sqlStr(e.category)}::exercise_category_enum,
  ${sqlArr(e.specificMuscles)},
  ${sqlStr(e.primaryMuscle)},
  ${sqlArr(e.secondaryMuscles)},
  ${sqlStr(e.equipment)},
  ${sqlStr(e.difficulty)},
  ${sqlStr(e.functionObjective)},
  ${Number(e.recommendedSets)},
  ${sqlStr(e.recommendedReps)},
  ${sqlStr(e.mediaUrl)},
  ${sqlStr(e.thumbnailUrl)},
  ${sqlStr(e.mediaType)},
  ${sqlStr(e.aspectRatio)},
  ${sqlStr(e.fallbackPrompt)},
  ${sqlStr(e.startingPosition)},
  ${sqlJson(e.movementSteps)},
  ${sqlJson(e.commonMistakes)},
  ${sqlStr(e.breathingTip)}
)`,
  );

  const sql = `-- ============================================================================
-- DestravaFIT — Categorias Musculares (PUSH/PULL/LEGS/CORE) + 30 Novos Exercícios
-- Gerado automaticamente a partir de exercise.ts, existingExerciseEnrichment.ts e seedExercisesNew30.ts
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'exercise_category_enum') THEN
    CREATE TYPE exercise_category_enum AS ENUM ('PUSH', 'PULL', 'LEGS', 'CORE');
  END IF;
END
$$;

-- Tabela de referência das 4 categorias e funções dos grupos musculares
CREATE TABLE IF NOT EXISTS public.muscle_categories (
  id exercise_category_enum PRIMARY KEY,
  title TEXT NOT NULL,
  function_description TEXT NOT NULL,
  muscles JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.muscle_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Categorias musculares públicas" ON public.muscle_categories;
CREATE POLICY "Categorias musculares públicas"
  ON public.muscle_categories FOR SELECT
  USING (TRUE);

INSERT INTO public.muscle_categories (id, title, function_description, muscles, sort_order)
VALUES
${categoryRows.join(',\n')}
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  function_description = EXCLUDED.function_description,
  muscles = EXCLUDED.muscles,
  sort_order = EXCLUDED.sort_order,
  updated_at = NOW();

-- Novas colunas na tabela de exercícios (retrocompatível com migrations 001..003)
ALTER TABLE public.exercises
  ADD COLUMN IF NOT EXISTS category exercise_category_enum NOT NULL DEFAULT 'PUSH',
  ADD COLUMN IF NOT EXISTS specific_muscles TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS function_objective TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS recommended_sets INT NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS recommended_reps TEXT NOT NULL DEFAULT '10-12';

CREATE INDEX IF NOT EXISTS idx_exercises_category ON public.exercises (category);
CREATE INDEX IF NOT EXISTS idx_exercises_specific_muscles ON public.exercises USING GIN (specific_muscles);

-- Atualiza função de índice textual para incluir categoria e músculos específicos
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
      COALESCE(array_to_string(NEW.secondary_muscles, ' '), '') || ' ' ||
      COALESCE(array_to_string(NEW.specific_muscles, ' '), '') || ' ' ||
      COALESCE(NEW.category::TEXT, '') || ' ' ||
      COALESCE(NEW.muscle_group::TEXT, '') || ' ' ||
      COALESCE(NEW.equipment::TEXT, '')
    )
  );
  RETURN NEW;
END;
$$;

-- Atualiza RPC search_exercises mantendo compatibilidade retroativa
CREATE OR REPLACE FUNCTION public.search_exercises(
  search_query TEXT DEFAULT '',
  filter_muscle muscle_group_enum DEFAULT NULL,
  filter_equipment equipment_enum DEFAULT NULL,
  filter_category exercise_category_enum DEFAULT NULL,
  filter_specific_muscle TEXT DEFAULT NULL,
  filter_difficulty difficulty_enum DEFAULT NULL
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
    AND (filter_category IS NULL OR e.category = filter_category)
    AND (filter_specific_muscle IS NULL OR filter_specific_muscle = ANY(e.specific_muscles))
    AND (filter_difficulty IS NULL OR e.difficulty = filter_difficulty)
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

-- Enriquece os 60 exercícios existentes com categoria, músculos específicos, função e séries/reps
${updateExistingStatements.join('\n\n')}

-- Insere os 30 novos exercícios inéditos (totalizando 90 exercícios)
INSERT INTO public.exercises (
  id,
  slug,
  name,
  popular_names,
  muscle_group,
  category,
  specific_muscles,
  primary_muscle,
  secondary_muscles,
  equipment,
  difficulty,
  function_objective,
  recommended_sets,
  recommended_reps,
  media_url,
  thumbnail_url,
  media_type,
  aspect_ratio,
  fallback_prompt,
  starting_position,
  movement_steps,
  common_mistakes,
  breathing_tip
)
VALUES
${newRows.join(',\n')}
ON CONFLICT (slug) DO NOTHING;
`;

  fs.writeFileSync(outPath, sql, 'utf8');
  console.log(
    `Migration 004 gerada com sucesso: ${outPath} (4 categorias + 60 enriquecidos + ${NEW_30_EXERCISES.length} novos)`,
  );
}

generateMigration004();
