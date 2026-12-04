import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const srcPath = path.join(process.cwd(), 'src', 'data', 'seedExercisesExtra.ts');
const outPath = path.join(process.cwd(), 'supabase', 'migrations', '003_expand_40_exercises.sql');

const rawTs = fs.readFileSync(srcPath, 'utf8');
const transpiled = ts.transpileModule(rawTs, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

const mod = { exports: {} };
new Function('exports', 'module', transpiled)(mod.exports, mod);
const exercises = mod.exports.EXTRA_40_EXERCISES;

const sqlStr = (s) => `'${String(s).replace(/'/g, "''")}'`;
const sqlArr = (arr) =>
  arr && arr.length > 0 ? `ARRAY[${arr.map(sqlStr).join(', ')}]` : `'{}'::text[]`;
const sqlJson = (arr) => `${sqlStr(JSON.stringify(arr))}::jsonb`;

const rows = exercises.map(
  (e) => `(
  ${sqlStr(e.id)},
  ${sqlStr(e.slug)},
  ${sqlStr(e.name)},
  ${sqlArr(e.popularNames)},
  ${sqlStr(e.muscleGroup)},
  ${sqlStr(e.primaryMuscle)},
  ${sqlArr(e.secondaryMuscles)},
  ${sqlStr(e.equipment)},
  ${sqlStr(e.difficulty)},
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
-- Academia Blindão — Expansão do Catálogo (+40 Exercícios | Total: 60)
-- Gerado automaticamente a partir de src/data/seedExercisesExtra.ts
-- ============================================================================

INSERT INTO public.exercises (
  id,
  slug,
  name,
  popular_names,
  muscle_group,
  primary_muscle,
  secondary_muscles,
  equipment,
  difficulty,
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
${rows.join(',\n')}
ON CONFLICT (slug) DO NOTHING;
`;

fs.writeFileSync(outPath, sql, 'utf8');
console.log(`Migration SQL gerada com sucesso: ${outPath} (${exercises.length} exercícios)`);
