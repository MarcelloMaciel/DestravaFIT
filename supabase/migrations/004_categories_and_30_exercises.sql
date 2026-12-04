-- ============================================================================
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
(
  'PUSH'::exercise_category_enum,
  'Membros Superiores — Empurrar',
  'Reúne exercícios de empurrar cargas na horizontal ou acima da cabeça e extensões de cotovelo, fortalecendo peitoral, deltoides e tríceps.',
  '[{"id":"peitoral","name":"Peitoral maior e menor","function_description":"Peitoral: realiza movimentos de empurrar, adução horizontal (fechar os braços à frente) e flexão do ombro, além de estabilizar a escápula."},{"id":"deltoides","name":"Deltoide anterior, lateral e posterior","function_description":"Deltoides: auxiliam na elevação, abdução e movimentação dos braços em diferentes direções (frente, lateral e posterior)."},{"id":"triceps","name":"Tríceps braquial","function_description":"Tríceps: responsável pela extensão do cotovelo, garantindo força para esticar os braços em movimentos de empurrar."}]'::jsonb,
  1
),
(
  'PULL'::exercise_category_enum,
  'Membros Superiores — Puxar',
  'Concentra movimentos de puxada vertical e remadas que melhoram postura, força das costas, retração escapular e flexão dos braços.',
  '[{"id":"latissimo_dorso","name":"Latíssimo do dorso (costas)","function_description":"Latíssimo do dorso: auxilia na extensão, adução e rotação interna do ombro, tracionando os braços para baixo e para trás."},{"id":"trapezio","name":"Trapézio (superior, médio e inferior)","function_description":"Trapézio: estabiliza, eleva, retrai e deprime as escápulas, mantendo ombros e pescoço alinhados durante puxadas."},{"id":"romboides","name":"Romboides","function_description":"Romboides: aproximam as escápulas da coluna vertebral (retração escapular), essenciais para postura firme nas remadas."},{"id":"biceps","name":"Bíceps braquial","function_description":"Bíceps: realiza flexão do cotovelo e auxilia na supinação do antebraço (girar a palma da mão para cima)."},{"id":"braquial_braquiorradial","name":"Braquial e braquiorradial","function_description":"Braquial e braquiorradial: realizam a flexão do cotovelo com pegada neutra ou pronada, reforçando a força de braços e antebraços."}]'::jsonb,
  2
),
(
  'LEGS'::exercise_category_enum,
  'Membros Inferiores',
  'Engloba padrões de agachar, estender o quadril e isolar joelho, tornozelo e quadril para força, mobilidade e proteção articular.',
  '[{"id":"quadriceps","name":"Quadríceps","function_description":"Quadríceps: realiza a extensão do joelho e auxilia na estabilização articular ao agachar, levantar e subir escadas."},{"id":"isquiotibiais","name":"Isquiotibiais","function_description":"Isquiotibiais: realizam flexão do joelho e extensão do quadril, protegendo os joelhos e gerando potência na parte posterior da coxa."},{"id":"gluteos","name":"Glúteo máximo, médio e mínimo","function_description":"Glúteos: participam da extensão, abdução e estabilização do quadril e da pelve em agachamentos, passadas e elevações pélvicas."},{"id":"panturrilhas","name":"Panturrilhas (gastrocnêmio e sóleo)","function_description":"Panturrilhas: auxiliam na flexão plantar do tornozelo, garantindo impulso, equilíbrio e absorção de impacto ao caminhar e correr."},{"id":"adutores_abdutores","name":"Adutores e abdutores","function_description":"Adutores e abdutores: realizam o fechamento e a abertura das pernas, estabilizando o alinhamento dos quadris e joelhos."}]'::jsonb,
  3
),
(
  'CORE'::exercise_category_enum,
  'Core',
  'Trabalha o cinturão central do corpo para estabilizar a coluna vertebral, proteger a lombar e transferir força com segurança.',
  '[{"id":"reto_abdominal","name":"Reto abdominal","function_description":"Reto abdominal: realiza a flexão da coluna para frente e auxilia na estabilização da pelve e das costelas."},{"id":"obliquos","name":"Oblíquos internos e externos","function_description":"Oblíquos: realizam rotação, inclinação lateral e controle anti-rotação do tronco, protegendo a cintura."},{"id":"transverso_abdominal","name":"Transverso abdominal","function_description":"Transverso abdominal: atua como cinturão profundo do abdômen, comprimindo a parede abdominal e estabilizando a coluna."},{"id":"eretor_espinha","name":"Eretor da espinha (lombar)","function_description":"Lombar (eretor da espinha): auxilia na extensão, sustentação ereta e estabilização da coluna vertebral."},{"id":"multifidos","name":"Multífidos","function_description":"Multífidos: músculos profundos ao longo das vértebras que garantem estabilidade segmentar da coluna durante movimentos."}]'::jsonb,
  4
)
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
UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['quadriceps', 'gluteos', 'isquiotibiais'],
  function_objective = 'Desenvolver força funcional de pernas e glúteos, ensinando o padrão seguro de sentar e levantar com controle articular.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'agachamento-livre';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['latissimo_dorso', 'biceps', 'romboides'],
  function_objective = 'Fortalecer a largura das costas (latíssimo do dorso) e melhorar a postura escapular puxando no plano vertical.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'puxada-frontal-polia';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['peitoral', 'triceps', 'deltoides'],
  function_objective = 'Construir força e massa no peitoral maior com amplitude livre, corrigindo assimetrias entre o braço direito e esquerdo.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'supino-reto-halteres';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['deltoides', 'triceps'],
  function_objective = 'Fortalecer deltoides e estabilidade dos ombros ao empurrar cargas acima da cabeça com apoio postural das costas.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'desenvolvimento-ombros-halteres';

UPDATE public.exercises
SET
  category = 'CORE'::exercise_category_enum,
  specific_muscles = ARRAY['transverso_abdominal', 'reto_abdominal', 'eretor_espinha'],
  function_objective = 'Treinar resistência isométrica do cinturão abdominal profundo, protegendo a coluna contra arqueamento lombar.',
  recommended_sets = 3,
  recommended_reps = '30-45s'
WHERE slug = 'prancha-abdominal';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['peitoral', 'triceps', 'deltoides'],
  function_objective = 'Desenvolver força integrada de peito, ombros e tríceps usando o peso do corpo com estabilidade ativa do tronco.',
  recommended_sets = 3,
  recommended_reps = '8-12'
WHERE slug = 'flexao-de-bracos';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['peitoral', 'triceps', 'deltoides'],
  function_objective = 'Promover ganho de força global de peitoral, deltoide anterior e tríceps permitindo progressão consistente de cargas.',
  recommended_sets = 3,
  recommended_reps = '8-12'
WHERE slug = 'supino-reto-barra';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['peitoral', 'triceps', 'deltoides'],
  function_objective = 'Isolar o movimento de empurrar peitoral com trajetória guiada, ideal para iniciantes ganharem confiança sem desequilíbrios.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'supino-maquina-articulado';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['latissimo_dorso', 'romboides', 'trapezio', 'biceps'],
  function_objective = 'Fortalecer o meio das costas e aproximar as escápulas, combatendo ombros caídos para frente no dia a dia.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'remada-baixa-polia';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['latissimo_dorso', 'romboides', 'biceps'],
  function_objective = 'Trabalhar um lado das costas de cada vez com apoio no banco, gerando máxima contração dorsal sem sobrecarregar a lombar.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'remada-unilateral-halter';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['latissimo_dorso', 'romboides', 'trapezio', 'biceps'],
  function_objective = 'Desenvolver espessura e força estrutural em toda a musculatura das costas com alta ativação estabilizadora do tronco.',
  recommended_sets = 4,
  recommended_reps = '8-12'
WHERE slug = 'remada-curvada-barra';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['quadriceps', 'gluteos', 'isquiotibiais'],
  function_objective = 'Fortalecer quadríceps e glúteos com segurança na coluna apoiada, permitindo boa amplitude de flexão de joelhos e quadril.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'leg-press-45';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['quadriceps'],
  function_objective = 'Isolar a extensão do joelho para fortalecer diretamente os quatro feixes do quadríceps e estabilizar a articulação.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'cadeira-extensora';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['quadriceps', 'gluteos', 'isquiotibiais'],
  function_objective = 'Desenvolver força unilateral, equilíbrio e coordenação entre quadríceps e glúteos corrigindo diferenças entre as pernas.',
  recommended_sets = 3,
  recommended_reps = '10 cada perna'
WHERE slug = 'afundo-halteres';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['quadriceps', 'gluteos', 'isquiotibiais'],
  function_objective = 'Construir força máxima e massa em membros inferiores através de movimento multiarticular completo com barra.',
  recommended_sets = 4,
  recommended_reps = '8-12'
WHERE slug = 'agachamento-barra-livre';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['deltoides'],
  function_objective = 'Isolar a abdução do ombro para fortalecer o deltoide lateral, ampliando a estabilidade e o contorno dos ombros.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'elevacao-lateral-halteres';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['biceps', 'braquial_braquiorradial'],
  function_objective = 'Desenvolver força e volume do bíceps braquial por meio da flexão simultânea dos cotovelos com pegada supinada.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'rosca-direta-barra';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['triceps'],
  function_objective = 'Isolar a extensão dos cotovelos com tensão contínua do cabo para fortalecer todas as cabeças do tríceps braquial.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'triceps-polia-corda';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['biceps', 'braquial_braquiorradial'],
  function_objective = 'Trabalhar flexão de cotovelo e supinação do antebraço de forma alternada, favorecendo foco unilateral no bíceps.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'rosca-alternada-halteres';

UPDATE public.exercises
SET
  category = 'CORE'::exercise_category_enum,
  specific_muscles = ARRAY['reto_abdominal'],
  function_objective = 'Ativar diretamente a porção superior do reto abdominal pela flexão controlada da coluna torácica no solo.',
  recommended_sets = 3,
  recommended_reps = '15-20'
WHERE slug = 'abdominal-supra-solo';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['peitoral', 'deltoides', 'triceps'],
  function_objective = 'Direcionar maior estímulo para a porção clavicular (superior) do peitoral mantendo conforto articular nos ombros.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'supino-inclinado-halteres';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['peitoral', 'deltoides', 'triceps'],
  function_objective = 'Desenvolver força e hipertrofia no peitoral superior e deltoide anterior com barra em banco inclinado.',
  recommended_sets = 4,
  recommended_reps = '8-12'
WHERE slug = 'supino-inclinado-barra';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['peitoral', 'deltoides'],
  function_objective = 'Isolar a adução horizontal dos ombros com tensão constante para máxima ativação do peitoral sem fadiga precoce do tríceps.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'crucifixo-maquina-peck-deck';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['peitoral', 'deltoides'],
  function_objective = 'Promover alongamento controlado e contração isolada das fibras do peitoral maior com arco amplo dos braços.',
  recommended_sets = 3,
  recommended_reps = '12'
WHERE slug = 'crucifixo-reto-halteres';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['peitoral', 'deltoides'],
  function_objective = 'Enfatizar a adução horizontal e descendente dos braços nos cabos, mantendo tensão contínua no peitoral medial e inferior.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'crossover-polia-alta';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['peitoral', 'triceps', 'deltoides'],
  function_objective = 'Facilitar o aprendizado da flexão de braços reduzindo a carga corporal, fortalecendo peitoral, tríceps e core.',
  recommended_sets = 3,
  recommended_reps = '10-15'
WHERE slug = 'flexao-inclinada-banco';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['latissimo_dorso', 'biceps'],
  function_objective = 'Trabalhar o latíssimo do dorso com maior assistência do bíceps em pegada fechada e palmas voltadas para o corpo.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'puxada-supinada-polia';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['latissimo_dorso', 'romboides', 'biceps'],
  function_objective = 'Estimular o latíssimo do dorso e o meio das costas em pegada neutra confortável para punhos e ombros.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'puxada-triangulo-polia';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['latissimo_dorso', 'romboides', 'trapezio', 'biceps'],
  function_objective = 'Fortalecer romboides, trapézio médio e dorsais com apoio peitoral que elimina sobrecarga na lombar.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'remada-maquina-articulada';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['latissimo_dorso'],
  function_objective = 'Isolar a extensão do ombro sem participação do bíceps, conectando a percepção de força diretamente ao latíssimo do dorso.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'pulldown-corda-polia';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['latissimo_dorso', 'romboides', 'biceps'],
  function_objective = 'Construir força horizontal nas costas e retração escapular usando apenas o peso corporal em barra baixa.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'remada-australiana-barra';

UPDATE public.exercises
SET
  category = 'CORE'::exercise_category_enum,
  specific_muscles = ARRAY['eretor_espinha', 'multifidos'],
  function_objective = 'Fortalecer o eretor da espinha (lombar) e os multífidos, melhorando a sustentação postural da coluna vertebral.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'superman-solo';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['trapezio', 'romboides'],
  function_objective = 'Fortalecer trapézio médio, romboides e rotadores do ombro, equilibrando a postura contra horas sentado.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'face-pull-polia';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['isquiotibiais', 'panturrilhas'],
  function_objective = 'Isolar a flexão do joelho em decúbito ventral para fortalecer e proteger os músculos isquiotibiais (posterior de coxa).',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'mesa-flexora';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['isquiotibiais', 'panturrilhas'],
  function_objective = 'Promover alongamento maior e contração eficaz dos isquiotibiais com o quadril flexionado e coluna estabilizada.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'cadeira-flexora';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['adutores_abdutores', 'gluteos'],
  function_objective = 'Fortalecer glúteo médio, mínimo e abdutores para estabilizar o quadril e evitar que os joelhos caiam para dentro.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'cadeira-abdutora';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['adutores_abdutores'],
  function_objective = 'Fortalecer a musculatura adutora na face interna da coxa, contribuindo para estabilidade pélvica e proteção da virilha.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'cadeira-adutora';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['gluteos', 'isquiotibiais'],
  function_objective = 'Ativar a extensão do quadril com foco em glúteo máximo sem sobrecarga axial na coluna, ótimo para iniciantes.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'elevacao-pelvica-solo';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['gluteos', 'isquiotibiais', 'quadriceps'],
  function_objective = 'Maximizar força e hipertrofia do glúteo máximo com carga progressiva no pico de extensão do quadril.',
  recommended_sets = 4,
  recommended_reps = '8-12'
WHERE slug = 'elevacao-pelvica-barra';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['isquiotibiais', 'gluteos'],
  function_objective = 'Ensinar a dobradiça de quadril com halteres para alongar e fortalecer intensamente isquiotibiais e glúteos.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'stiff-halteres';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['quadriceps', 'gluteos'],
  function_objective = 'Melhorar profundidade e postura ereta no agachamento usando um halter à frente do peito como contrapeso natural.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'agachamento-goblet-halter';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['quadriceps', 'gluteos', 'isquiotibiais'],
  function_objective = 'Gerar alto estímulo unilateral em glúteos e quadríceps, desafiando equilíbrio, força e simetria das pernas.',
  recommended_sets = 3,
  recommended_reps = '8-10 cada perna'
WHERE slug = 'agachamento-bulgaro-halteres';

UPDATE public.exercises
SET
  category = 'LEGS'::exercise_category_enum,
  specific_muscles = ARRAY['panturrilhas'],
  function_objective = 'Fortalecer o gastrocnêmio por meio da flexão plantar completa do tornozelo com joelhos estendidos.',
  recommended_sets = 4,
  recommended_reps = '15-20'
WHERE slug = 'panturrilha-em-pe';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['deltoides', 'triceps'],
  function_objective = 'Fortalecer deltoides anterior e lateral com trajeto guiado e encosto firme, facilitando o controle do movimento.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'desenvolvimento-maquina';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['deltoides', 'triceps'],
  function_objective = 'Desenvolver força e potência vertical nos ombros e tríceps em pé, exigindo estabilização firme de glúteos e abdômen.',
  recommended_sets = 4,
  recommended_reps = '8-10'
WHERE slug = 'desenvolvimento-militar-barra';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['deltoides', 'peitoral'],
  function_objective = 'Isolar a flexão do ombro para fortalecer o deltoide anterior com movimento controlado e sem balanço do tronco.',
  recommended_sets = 3,
  recommended_reps = '12'
WHERE slug = 'elevacao-frontal-halteres';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['deltoides'],
  function_objective = 'Fortalecer a porção posterior do deltoide, equilibrando o desenvolvimento dos ombros e melhorando o alinhamento postural.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'crucifixo-inverso-halteres';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['deltoides'],
  function_objective = 'Isolar o deltoide posterior com apoio frontal no peito e tensão contínua das placas da máquina.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'crucifixo-inverso-maquina';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['trapezio'],
  function_objective = 'Fortalecer o trapézio superior mediante elevação vertical controlada das escápulas, sustentando melhor pescoço e ombros.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'encolhimento-ombros-halteres';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['braquial_braquiorradial', 'biceps'],
  function_objective = 'Enfatizar braquial e braquiorradial com pegada neutra, aumentando a força da pegada e o volume lateral do braço.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'rosca-martelo-halteres';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['biceps', 'braquial_braquiorradial'],
  function_objective = 'Isolar ao máximo a flexão do cotovelo apoiando o braço na coxa, eliminando qualquer impulso do tronco.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'rosca-concentrada-halter';

UPDATE public.exercises
SET
  category = 'PULL'::exercise_category_enum,
  specific_muscles = ARRAY['biceps', 'braquial_braquiorradial'],
  function_objective = 'Manter resistência constante do cabo em todo o arco de flexão do cotovelo, otimizando o recrutamento do bíceps.',
  recommended_sets = 3,
  recommended_reps = '12'
WHERE slug = 'rosca-polia-baixa';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['triceps'],
  function_objective = 'Alongar e fortalecer com intensidade a cabeça longa do tríceps braquial com os braços elevados acima da cabeça.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'triceps-frances-halter';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['triceps'],
  function_objective = 'Desenvolver força e massa nas três cabeças do tríceps isolando a extensão do cotovelo em banco reto.',
  recommended_sets = 3,
  recommended_reps = '10-12'
WHERE slug = 'triceps-testa-barra';

UPDATE public.exercises
SET
  category = 'PUSH'::exercise_category_enum,
  specific_muscles = ARRAY['triceps', 'peitoral', 'deltoides'],
  function_objective = 'Fortalecer tríceps e parte anterior de ombros usando o próprio peso corporal apoiado em um banco.',
  recommended_sets = 3,
  recommended_reps = '10-15'
WHERE slug = 'mergulho-banco-triceps';

UPDATE public.exercises
SET
  category = 'CORE'::exercise_category_enum,
  specific_muscles = ARRAY['obliquos', 'transverso_abdominal'],
  function_objective = 'Fortalecer oblíquos internos e externos na estabilização lateral da coluna, prevenindo desvios e dores lombares.',
  recommended_sets = 3,
  recommended_reps = '25-35s cada lado'
WHERE slug = 'prancha-lateral';

UPDATE public.exercises
SET
  category = 'CORE'::exercise_category_enum,
  specific_muscles = ARRAY['obliquos', 'reto_abdominal'],
  function_objective = 'Combinar flexão e rotação controlada do tronco para ativar simultaneamente reto abdominal e oblíquos.',
  recommended_sets = 3,
  recommended_reps = '16-20'
WHERE slug = 'abdominal-bicicleta';

UPDATE public.exercises
SET
  category = 'CORE'::exercise_category_enum,
  specific_muscles = ARRAY['reto_abdominal', 'transverso_abdominal'],
  function_objective = 'Fortalecer a porção infra do reto abdominal e o controle pélvico mantendo a lombar estabilizada no solo.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'elevacao-pernas-deitado';

UPDATE public.exercises
SET
  category = 'CORE'::exercise_category_enum,
  specific_muscles = ARRAY['transverso_abdominal', 'multifidos', 'eretor_espinha'],
  function_objective = 'Treinar coordenação e estabilidade profunda do transverso abdominal e multífidos enquanto braços e pernas se movem.',
  recommended_sets = 3,
  recommended_reps = '10 cada lado'
WHERE slug = 'dead-bug-core';

UPDATE public.exercises
SET
  category = 'CORE'::exercise_category_enum,
  specific_muscles = ARRAY['reto_abdominal', 'obliquos'],
  function_objective = 'Permitir progressão de carga na flexão do tronco na polia alta para fortalecimento e definição do reto abdominal.',
  recommended_sets = 3,
  recommended_reps = '12-15'
WHERE slug = 'abdominal-cabo-ajoelhado';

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
(
  '11111111-1111-4111-8111-000000000061',
  'supino-declinado-barra',
  'Supino Declinado com Barra',
  ARRAY['supino declinado', 'peito inferior barra', 'declinado barra'],
  'peito',
  'PUSH'::exercise_category_enum,
  ARRAY['peitoral', 'triceps', 'deltoides'],
  'Peitoral Maior (Porção Inferior)',
  ARRAY['Peitoral menor', 'Tríceps braquial', 'Deltóide anterior'],
  'barra',
  'intermediario',
  'Fortalecer a porção inferior do peitoral maior e aumentar a capacidade de empurrar reduzindo a tensão direta na parte frontal dos ombros.',
  3,
  '8-12',
  '/media/videos/supino-declinado-barra.mp4',
  '/media/thumbs/supino-declinado-barra.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a decline barbell bench press, 45-degree side angle, feet hooked under leg pads, bar lowering smoothly to lower chest, highlight on lower pectorals, 4s seamless loop, 24fps.',
  'Prenda os tornozelos sob os apoios do banco declinado, deite-se com os ombros firmes no estofado e segure a barra pouco além da largura dos ombros.',
  '["Retire a barra do suporte e estabilize acima da linha baixa do peito.","Desça a barra de forma controlada até quase tocar a parte inferior do peitoral.","Empurre a barra para cima sem travar bruscamente os cotovelos."]'::jsonb,
  '["Descer a barra na direção do pescoço em vez da linha baixa do peito.","Bater a barra contra o peito para ganhar impulso na subida."]'::jsonb,
  'Inspire ao descer a barra e expire firme ao empurrar para cima.'
),
(
  '11111111-1111-4111-8111-000000000062',
  'crucifixo-inclinado-halteres',
  'Crucifixo Inclinado com Halteres',
  ARRAY['crucifixo inclinado', 'abertura inclinada', 'peito superior halteres'],
  'peito',
  'PUSH'::exercise_category_enum,
  ARRAY['peitoral', 'deltoides'],
  'Peitoral Maior (Porção Superior)',
  ARRAY['Deltóide anterior', 'Peitoral menor'],
  'halteres',
  'iniciante',
  'Promover adução horizontal em ângulo inclinado para alongar e fortalecer as fibras superiores do peitoral com tensão controlada.',
  3,
  '10-12',
  '/media/videos/crucifixo-inclinado-halteres.mp4',
  '/media/thumbs/crucifixo-inclinado-halteres.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of an incline dumbbell fly on 30-degree bench, front-45 view, soft elbow bend maintained throughout arc, highlight on upper pectorals, 4s seamless loop, 24fps.',
  'Deite no banco inclinado a cerca de 30°, pés firmes no chão, segurando os halteres acima da parte alta do peito com palmas voltadas uma para a outra.',
  '["Mantenha uma leve dobra fixa nos cotovelos e abra os braços em arco amplo para os lados.","Desça até sentir alongamento confortável na parte superior do peito.","Feche os braços em arco retornando ao centro sem bater os halteres."]'::jsonb,
  '["Abaixar demais os halteres atrás da linha dos ombros.","Dobrar os cotovelos como no supino perdendo o foco de abertura."]'::jsonb,
  'Inspire enquanto abre os braços e solte o ar ao fechar acima do peito.'
),
(
  '11111111-1111-4111-8111-000000000063',
  'crossover-polia-baixa',
  'Crossover na Polia Baixa',
  ARRAY['cross baixo', 'crucifixo polia baixa', 'peito superior cabo'],
  'peito',
  'PUSH'::exercise_category_enum,
  ARRAY['peitoral', 'deltoides'],
  'Peitoral Maior (Porção Superior)',
  ARRAY['Deltóide anterior', 'Peitoral menor'],
  'maquinas',
  'intermediario',
  'Combinar flexão do ombro e adução horizontal com resistência ascendente dos cabos para enfatizar a parte superior do peitoral.',
  3,
  '12-15',
  '/media/videos/crossover-polia-baixa.mp4',
  '/media/thumbs/crossover-polia-baixa.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a standing low-to-high cable chest fly, front-45 angle, staggered stance, sweeping handles upward to upper chest level, highlight on upper chest, 4s seamless loop, 24fps.',
  'Ajuste as duas polias na posição mais baixa, segure um puxador em cada mão, dê um passo à frente para estabilizar e mantenha o peito aberto.',
  '["Eleve e junte as mãos em arco para cima até a altura da parte superior do peito/queixo.","Contraia o peitoral por 1 segundo mantendo os cotovelos levemente flexionados.","Retorne devagar para baixo e para fora controlando o cabo até a lateral das coxas."]'::jsonb,
  '["Jogar a lombar para trás para puxar peso excessivo.","Encolher os ombros em direção às orelhas na subida."]'::jsonb,
  'Expire ao juntar e elevar os cabos e inspire ao retornar devagar.'
),
(
  '11111111-1111-4111-8111-000000000064',
  'paralelas-peito-triceps',
  'Mergulho nas Paralelas (Peito e Tríceps)',
  ARRAY['paralelas', 'dips', 'mergulho barra paralela'],
  'peito',
  'PUSH'::exercise_category_enum,
  ARRAY['peitoral', 'triceps', 'deltoides'],
  'Peitoral Inferior e Tríceps Braquial',
  ARRAY['Peitoral menor', 'Deltóide anterior'],
  'peso_corporal',
  'avancado',
  'Construir alta força relativa de empurrar, recrutando simultaneamente peitoral inferior, peitoral menor, deltoide anterior e tríceps.',
  3,
  '6-10',
  '/media/videos/paralelas-peito-triceps.mp4',
  '/media/thumbs/paralelas-peito-triceps.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of parallel bar chest and triceps dips, 45-degree side angle, slight forward torso lean, controlled descent to 90-degree elbow angle, highlight on lower chest and triceps, 4s seamless loop, 24fps.',
  'Apoie as mãos firmes nas barras paralelas, sustente o corpo com braços estendidos, ombros afastados das orelhas e tronco levemente inclinado à frente.',
  '["Dobre os cotovelos para trás descendo o corpo com controle até formar cerca de 90° nos braços.","Mantenha o abdômen travado para evitar balançar as pernas.","Empurre as barras com firmeza voltando até quase esticar os cotovelos."]'::jsonb,
  '["Descer muito fundo sobrecarregando a cápsula anterior do ombro.","Deixar os ombros subirem perto das orelhas no fundo do movimento."]'::jsonb,
  'Inspire na descida controlada e solte o ar ao empurrar o corpo para cima.'
),
(
  '11111111-1111-4111-8111-000000000065',
  'desenvolvimento-arnold-halteres',
  'Desenvolvimento Arnold com Halteres',
  ARRAY['arnold press', 'desenvolvimento arnold', 'ombro rotacao'],
  'ombros',
  'PUSH'::exercise_category_enum,
  ARRAY['deltoides', 'triceps'],
  'Deltóide Anterior e Lateral',
  ARRAY['Tríceps braquial', 'Peitoral superior'],
  'halteres',
  'intermediario',
  'Trabalhar as porções anterior e lateral do deltoide em arco contínuo com rotação controlada de ombro e extensão de cotovelo.',
  3,
  '10-12',
  '/media/videos/desenvolvimento-arnold-halteres.mp4',
  '/media/thumbs/desenvolvimento-arnold-halteres.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of seated Arnold dumbbell shoulder press, front-45 angle, rotating palms from facing user to facing forward while pressing overhead, highlight on deltoids, 4s seamless loop, 24fps.',
  'Sente-se com costas apoiadas no banco reto. Segure os halteres à frente dos ombros com as palmas viradas para você.',
  '["Inicie empurrando os halteres para cima enquanto gira suavemente as palmas para frente.","Finalize acima da cabeça quase estendendo os cotovelos sem arquear a lombar.","Desça fazendo o caminho inverso, girando as palmas de volta para você na altura do peito."]'::jsonb,
  '["Acelerar demais a rotação perdendo o alinhamento dos punhos.","Descolar a lombar do encosto ao estender os braços no topo."]'::jsonb,
  'Expire enquanto gira e empurra para cima; inspire ao retornar à frente.'
),
(
  '11111111-1111-4111-8111-000000000066',
  'elevacao-lateral-polia',
  'Elevação Lateral na Polia',
  ARRAY['elevacao lateral cabo', 'ombro polia unilateral', 'lateral no cabo'],
  'ombros',
  'PUSH'::exercise_category_enum,
  ARRAY['deltoides'],
  'Deltóide Lateral',
  ARRAY['Deltóide anterior', 'Trapézio superior'],
  'maquinas',
  'iniciante',
  'Manter tensão constante desde o início do movimento de abdução do ombro, isolando o deltoide lateral de forma suave.',
  3,
  '12-15',
  '/media/videos/elevacao-lateral-polia.mp4',
  '/media/thumbs/elevacao-lateral-polia.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of standing unilateral low-cable lateral raise, front view, steady torso, raising cable arm laterally to shoulder height, highlight on lateral deltoid, 4s seamless loop, 24fps.',
  'Fique de lado para a polia baixa, segure a torre com a mão mais próxima e pegue o puxador com a mão oposta cruzando à frente da coxa.',
  '["Com o cotovelo levemente destravado, eleve o braço lateralmente até a altura do ombro.","Segure 1 segundo no topo sem encolher o trapézio.","Desça controlando o cabo até cruzar levemente à frente do quadril antes da próxima repetição."]'::jsonb,
  '["Inclinar o tronco para o lado tentando puxar carga alta.","Elevar a mão acima do cotovelo forçando o ombro."]'::jsonb,
  'Expire ao elevar o braço lateralmente e inspire na descida lenta.'
),
(
  '11111111-1111-4111-8111-000000000067',
  'triceps-pulley-barra',
  'Tríceps na Polia com Barra Reta',
  ARRAY['triceps barra', 'triceps pulley barra', 'triceps na polia'],
  'bracos',
  'PUSH'::exercise_category_enum,
  ARRAY['triceps'],
  'Tríceps Braquial',
  ARRAY['Antebraço'],
  'maquinas',
  'iniciante',
  'Fortalecer o tríceps braquial por meio de extensão bilateral estável dos cotovelos, permitindo boa progressão de carga com barra.',
  3,
  '10-12',
  '/media/videos/triceps-pulley-barra.mp4',
  '/media/thumbs/triceps-pulley-barra.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of straight-bar cable triceps pushdown, side-45 view, elbows pinned to ribs, pressing bar straight down until arms extend, highlight on triceps, 4s seamless loop, 24fps.',
  'Em pé de frente para a polia alta, segure a barra reta com palmas para baixo na largura dos ombros e cole os cotovelos junto às costelas.',
  '["Empurre a barra para baixo estendendo os cotovelos até os braços ficarem retos.","Mantenha os punhos neutros e os ombros imóveis.","Volte devagar até os antebraços ultrapassarem levemente o ângulo de 90°."]'::jsonb,
  '["Afastar os cotovelos para frente e para trás durante a execução.","Inclinar o tronco sobre a barra usando o peso do corpo."]'::jsonb,
  'Solte o ar ao empurrar a barra para baixo e inspire na subida.'
),
(
  '11111111-1111-4111-8111-000000000068',
  'triceps-coice-halter',
  'Tríceps Coice com Halter',
  ARRAY['triceps coice', 'kickback', 'triceps inclinado halter'],
  'bracos',
  'PUSH'::exercise_category_enum,
  ARRAY['triceps'],
  'Tríceps Braquial (Cabeça Lateral e Longa)',
  ARRAY['Deltóide posterior'],
  'halteres',
  'iniciante',
  'Maximizar a contração de pico do tríceps braquial com o braço paralelo ao tronco na extensão completa do cotovelo.',
  3,
  '12-15',
  '/media/videos/triceps-coice-halter.mp4',
  '/media/thumbs/triceps-coice-halter.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a bench-supported dumbbell triceps kickback, side profile, upper arm fixed parallel to torso, extending forearm backward smoothly, highlight on triceps, 4s seamless loop, 24fps.',
  'Apoie um joelho e a mão do mesmo lado em um banco reto, mantendo a coluna alinhada. Eleve o cotovelo do outro braço junto ao tronco em 90°.',
  '["Com o cotovelo fixo na altura das costas, estenda o antebraço para trás até alinhar o braço.","Segure 1 segundo apertando a parte de trás do braço.","Dobre o cotovelo devagar retornando a 90° sem balançar o ombro."]'::jsonb,
  '["Deixar o cotovelo cair durante a extensão.","Usar peso excessivo e balançar o braço como pêndulo."]'::jsonb,
  'Expire ao estender o braço para trás e inspire ao retornar a 90°.'
),
(
  '11111111-1111-4111-8111-000000000069',
  'barra-fixa-pronada',
  'Barra Fixa Pronada (ou Graviton)',
  ARRAY['barra fixa', 'pull up', 'barra costas', 'graviton'],
  'costas',
  'PULL'::exercise_category_enum,
  ARRAY['latissimo_dorso', 'romboides', 'trapezio', 'biceps'],
  'Latíssimo do Dorso (Costas)',
  ARRAY['Romboides', 'Trapézio inferior', 'Bíceps braquial', 'Braquiorradial'],
  'peso_corporal',
  'avancado',
  'Desenvolver força vertical máxima das costas, depressão escapular e sustentação do peso corporal com ativação integrada de core.',
  3,
  '6-10',
  '/media/videos/barra-fixa-pronada.mp4',
  '/media/thumbs/barra-fixa-pronada.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a strict pronated pull-up on overhead bar, front-45 view, smooth vertical pull lifting chest toward bar without kipping, highlight on lats and upper back, 4s seamless loop, 24fps.',
  'Segure a barra fixa com palmas para frente um pouco além da largura dos ombros (use elástico ou Graviton se estiver iniciando) e ative o abdômen.',
  '["Puxe os ombros para baixo e leve o peito em direção à barra conduzindo os cotovelos para o chão.","Passe o queixo da linha da barra mantendo o corpo firme sem balançar as pernas.","Desça devagar controlando o retorno até quase estender os braços."]'::jsonb,
  '["Dar chutes e impulsos com as pernas (kipping) para subir.","Encolher o pescoço levando os ombros até as orelhas no final."]'::jsonb,
  'Solte o ar ao puxar o corpo até a barra e inspire na descida controlada.'
),
(
  '11111111-1111-4111-8111-000000000070',
  'remada-cavalinho-barra',
  'Remada Cavalinho (Barra T)',
  ARRAY['remada cavalinho', 't bar row', 'cavalinho costas'],
  'costas',
  'PULL'::exercise_category_enum,
  ARRAY['latissimo_dorso', 'romboides', 'trapezio', 'biceps'],
  'Meio das Costas e Latíssimo do Dorso',
  ARRAY['Romboides', 'Trapézio médio', 'Bíceps braquial', 'Lombar'],
  'barra',
  'intermediario',
  'Gerar espessura e força no centro das costas (romboides, trapézio médio e latíssimo) com pegada neutra e estável.',
  4,
  '8-12',
  '/media/videos/remada-cavalinho-barra.mp4',
  '/media/thumbs/remada-cavalinho-barra.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a T-bar landmine row, 45-degree side view, flat neutral spine, pulling neutral V-handle toward lower chest, highlight on lats and mid-back, 4s seamless loop, 24fps.',
  'Posicione um pé de cada lado da barra (ou no apoio da máquina cavalinho), flexione levemente os joelhos, incline o tronco com coluna reta e segure o puxador.',
  '["Trave o abdômen para manter a coluna neutra durante toda a série.","Puxe o peso em direção ao abdômen alto levando os cotovelos para trás.","Aperte as escápulas no topo e desça a barra devagar até estender os braços."]'::jsonb,
  '["Arredondar a lombar durante a puxada.","Levantar o tronco a cada repetição usando impulso do quadril."]'::jsonb,
  'Expire ao puxar a carga para o peito e inspire ao estender os braços.'
),
(
  '11111111-1111-4111-8111-000000000071',
  'remada-inclinada-halteres',
  'Remada no Banco Inclinado com Halteres',
  ARRAY['remada banco inclinado', 'remada peito apoiado', 'seal row halter'],
  'costas',
  'PULL'::exercise_category_enum,
  ARRAY['romboides', 'trapezio', 'latissimo_dorso', 'biceps'],
  'Romboides, Trapézio Médio e Dorsal',
  ARRAY['Bíceps braquial', 'Braquial'],
  'halteres',
  'iniciante',
  'Fortalecer romboides, trapézio médio e dorsais com total proteção da lombar graças ao apoio contínuo do peito no banco inclinado.',
  3,
  '10-12',
  '/media/videos/remada-inclinada-halteres.mp4',
  '/media/thumbs/remada-inclinada-halteres.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of chest-supported incline dumbbell rows on a 45-degree bench, side angle, pulling dumbbells smoothly toward hips while squeezing shoulder blades, highlight on mid-back and lats, 4s seamless loop, 24fps.',
  'Deite de barriga para baixo em um banco inclinado a cerca de 45°, pés apoiados no chão e halteres pendentes em direção ao piso.',
  '["Puxe os dois halteres para cima e para trás levando os cotovelos na direção do quadril.","Aproxime as escápulas por 1 segundo mantendo o peito firme no encosto.","Desça os halteres devagar até alongar completamente os braços."]'::jsonb,
  '["Desencostar o peito do banco dando impulso com as costas.","Encolher os ombros para perto das orelhas ao puxar."]'::jsonb,
  'Solte o ar ao puxar os halteres e inspire na descida controlada.'
),
(
  '11111111-1111-4111-8111-000000000072',
  'retracao-escapular-polia',
  'Retração Escapular na Polia Baixa',
  ARRAY['remada escapular', 'retracao de escapulas', 'postura romboides'],
  'costas',
  'PULL'::exercise_category_enum,
  ARRAY['romboides', 'trapezio', 'latissimo_dorso'],
  'Romboides e Trapézio Médio/Inferior',
  ARRAY['Latíssimo do dorso'],
  'maquinas',
  'iniciante',
  'Ensinar o controle consciente das escápulas e fortalecer romboides e trapézio médio/inferior para melhorar postura e desempenho nas remadas.',
  3,
  '12-15',
  '/media/videos/retracao-escapular-polia.mp4',
  '/media/thumbs/retracao-escapular-polia.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of seated cable scapular retraction rows, side-45 view, arms straight moving shoulders backward to squeeze shoulder blades together, highlight on rhomboids and mid-traps, 4s seamless loop, 24fps.',
  'Sente-se na máquina de remada baixa com coluna ereta, pés firmes na plataforma e braços estendidos segurando o puxador.',
  '["Sem dobrar os cotovelos, puxe os ombros para trás aproximando as escápulas no meio das costas.","Mantenha o peito aberto e segure a contração firme por 2 segundos.","Deixe as escápulas deslizarem suavemente à frente até alongar o meio das costas."]'::jsonb,
  '["Dobrar os cotovelos transformando o exercício em uma remada comum.","Elevar os ombros para as orelhas em vez de puxá-los para trás e para baixo."]'::jsonb,
  'Expire ao fechar as escápulas atrás e inspire ao alongar à frente.'
),
(
  '11111111-1111-4111-8111-000000000073',
  'encolhimento-ombros-barra',
  'Encolhimento de Ombros com Barra',
  ARRAY['encolhimento barra', 'trapezio barra', 'barbell shrug'],
  'ombros',
  'PULL'::exercise_category_enum,
  ARRAY['trapezio'],
  'Trapézio Superior',
  ARRAY['Trapézio médio', 'Braquiorradial (pegada)'],
  'barra',
  'iniciante',
  'Fortalecer o trapézio superior na elevação e sustentação escapular com barra à frente do corpo, permitindo carga bilateral simétrica.',
  3,
  '12-15',
  '/media/videos/encolhimento-ombros-barra.mp4',
  '/media/thumbs/encolhimento-ombros-barra.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of standing barbell shrugs, front-45 view, straight arms lifting shoulders vertically toward ears without rolling, highlight on upper trapezius, 4s seamless loop, 24fps.',
  'Em pé com pés na largura dos ombros, segure a barra à frente das coxas com palmas voltadas para você e braços totalmente estendidos.',
  '["Eleve os ombros em linha reta para cima em direção às orelhas sem dobrar os cotovelos.","Segure 1 segundo no topo contraindo o trapézio superior.","Desça os ombros devagar até sentir alongamento completo na base do pescoço."]'::jsonb,
  '["Girar os ombros em círculos durante o exercício.","Flexionar os braços tentando ajudar na subida da barra."]'::jsonb,
  'Solte o ar ao elevar os ombros e inspire enquanto desce devagar.'
),
(
  '11111111-1111-4111-8111-000000000074',
  'rosca-scott-barra',
  'Rosca Scott com Barra W',
  ARRAY['rosca scott', 'biceps banco scott', 'preacher curl'],
  'bracos',
  'PULL'::exercise_category_enum,
  ARRAY['biceps', 'braquial_braquiorradial'],
  'Bíceps Braquial',
  ARRAY['Braquial', 'Braquiorradial'],
  'barra',
  'iniciante',
  'Isolar a flexão do cotovelo estabilizando os braços sobre o apoio Scott, impedindo balanço do corpo e enfatizando o bíceps braquial.',
  3,
  '10-12',
  '/media/videos/rosca-scott-barra.mp4',
  '/media/thumbs/rosca-scott-barra.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of seated EZ-bar preacher curl, 45-degree side view, upper arms resting firmly on angled pad, controlled curl without shoulder lift, highlight on biceps, 4s seamless loop, 24fps.',
  'Sente-se no banco Scott apoiando firmemente as axilas sobre a borda superior do estofado e segure a barra W com as palmas para cima.',
  '["Dobre os cotovelos subindo a barra até a linha do queixo/ombros sem desencostar os braços do apoio.","Aperte o bíceps por 1 segundo no topo sem jogar os cotovelos para cima.","Desça a barra devagar até quase esticar totalmente os braços."]'::jsonb,
  '["Esticar e travar os cotovelos com tranco no final da descida.","Levantar o quadril do assento para ajudar a subir uma carga alta."]'::jsonb,
  'Expire ao subir a barra e inspire controlando a descida.'
),
(
  '11111111-1111-4111-8111-000000000075',
  'rosca-inclinada-halteres',
  'Rosca Inclinada no Banco com Halteres',
  ARRAY['rosca inclinada', 'rosca banco 45', 'biceps inclinado'],
  'bracos',
  'PULL'::exercise_category_enum,
  ARRAY['biceps', 'braquial_braquiorradial'],
  'Bíceps Braquial (Cabeça Longa)',
  ARRAY['Braquial', 'Braquiorradial'],
  'halteres',
  'intermediario',
  'Alongar a cabeça longa do bíceps posicionando os braços atrás da linha do tronco, gerando forte estímulo de hipertrofia.',
  3,
  '10-12',
  '/media/videos/rosca-inclinada-halteres.mp4',
  '/media/thumbs/rosca-inclinada-halteres.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of seated incline dumbbell curls on 45-degree bench, side-45 view, upper arms perpendicular to floor, curling dumbbells without swinging elbows forward, highlight on biceps, 4s seamless loop, 24fps.',
  'Ajuste o banco a 45°–60°, apoie totalmente cabeça e costas, e deixe os braços pendurados na vertical com um halter em cada mão.',
  '["Mantendo os cotovelos apontados para o chão, suba os halteres dobrando apenas os cotovelos.","Contraia os bíceps no topo sem avançar os ombros para frente.","Desça bem devagar até estender os braços sentindo o alongamento completo."]'::jsonb,
  '["Projetar os cotovelos muito para frente no início da subida.","Desencostar as costas do banco para ajudar com impulso."]'::jsonb,
  'Solte o ar ao subir os halteres e inspire na descida lenta.'
),
(
  '11111111-1111-4111-8111-000000000076',
  'rosca-inversa-barra',
  'Rosca Inversa com Barra',
  ARRAY['rosca inversa', 'rosca pronada', 'antebraco barra', 'braquiorradial'],
  'bracos',
  'PULL'::exercise_category_enum,
  ARRAY['braquial_braquiorradial', 'biceps'],
  'Braquiorradial e Braquial',
  ARRAY['Bíceps braquial', 'Extensores do antebraço'],
  'barra',
  'iniciante',
  'Fortalecer o braquiorradial, o braquial e a musculatura do antebraço com pegada pronada, melhorando a força de pegada nas puxadas.',
  3,
  '12-15',
  '/media/videos/rosca-inversa-barra.mp4',
  '/media/thumbs/rosca-inversa-barra.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of standing overhand reverse barbell curl, 45-degree angle, palms facing down, wrists straight, elbows pinned to ribs, highlight on forearms and brachialis, 4s seamless loop, 24fps.',
  'Em pé com postura firme, segure a barra na largura dos ombros com as palmas viradas para baixo (pegada pronada) e cotovelos colados ao tronco.',
  '["Dobre os cotovelos elevando a barra até a altura do peito mantendo os punhos firmes e retos.","Mantenha os cotovelos juntos às costelas durante toda a subida.","Desça a barra de forma lenta e controlada até quase estender os braços."]'::jsonb,
  '["Dobrar os punhos para trás ou para baixo durante a subida.","Usar carga excessiva balançando o tronco."]'::jsonb,
  'Expire ao subir a barra e inspire enquanto desce devagar.'
),
(
  '11111111-1111-4111-8111-000000000077',
  'stiff-barra',
  'Stiff com Barra',
  ARRAY['stiff barra', 'stiff tradicional', 'levantamento romeno barra', 'rdl barra'],
  'pernas',
  'LEGS'::exercise_category_enum,
  ARRAY['isquiotibiais', 'gluteos', 'adutores_abdutores'],
  'Isquiotibiais (Posterior de Coxa) e Glúteo Máximo',
  ARRAY['Eretor da espinha (lombar)', 'Adutores'],
  'barra',
  'intermediario',
  'Desenvolver força e alongamento ativo dos isquiotibiais e potência na extensão do quadril (glúteos) com barra livre.',
  4,
  '8-12',
  '/media/videos/stiff-barra.mp4',
  '/media/thumbs/stiff-barra.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a barbell stiff-leg / Romanian deadlift from side profile, soft knee bend, flat neutral spine, sliding bar close to shins as hips hinge back, highlight on hamstrings and glutes, 4s seamless loop, 24fps.',
  'Em pé com pés na largura do quadril, segure a barra à frente das coxas com mãos pouco mais abertas que os quadris, peito aberto e joelhos levemente destravados.',
  '["Trave o abdômen e empurre o quadril para trás inclinando o tronco com a coluna totalmente reta.","Deslize a barra rente às coxas e canelas até sentir forte alongamento na parte de trás das coxas.","Empurre os pés no chão e contraia os glúteos para trazer o quadril de volta à posição ereta."]'::jsonb,
  '["Arredondar a lombar para descer mais a barra.","Afastar a barra das pernas durante a descida (sobrecarrega a coluna)."]'::jsonb,
  'Inspire travando o abdômen ao descer e solte o ar ao retornar à vertical.'
),
(
  '11111111-1111-4111-8111-000000000078',
  'agachamento-hack-maquina',
  'Agachamento Hack na Máquina',
  ARRAY['hack squat', 'agachamento hack', 'maquina hack'],
  'pernas',
  'LEGS'::exercise_category_enum,
  ARRAY['quadriceps', 'gluteos'],
  'Quadríceps',
  ARRAY['Glúteo máximo', 'Adutores'],
  'maquinas',
  'intermediario',
  'Enfatizar a extensão dos joelhos e o desenvolvimento do quadríceps com trajetória guiada e estabilidade total das costas.',
  3,
  '10-12',
  '/media/videos/agachamento-hack-maquina.mp4',
  '/media/thumbs/agachamento-hack-maquina.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a 45-degree hack squat machine exercise, side view, back pressed firmly against sled pad, deep controlled knee bend and smooth drive upward, highlight on quadriceps, 4s seamless loop, 24fps.',
  'Apoie ombros e costas firmemente nos estofados do Hack, posicione os pés no centro da plataforma na largura dos ombros e destrave as travas laterais.',
  '["Desça devagar dobrando os joelhos na direção das pontas dos pés até pelo menos 90°.","Mantenha lombar e calcanhares totalmente apoiados durante toda a descida.","Empurre a plataforma com firmeza para subir sem travar os joelhos no topo."]'::jsonb,
  '["Tirar os calcanhares da plataforma na parte baixa do movimento.","Deixar os joelhos caírem para dentro na subida."]'::jsonb,
  'Inspire ao descer no aparelho e expire ao empurrar para cima.'
),
(
  '11111111-1111-4111-8111-000000000079',
  'agachamento-sumo-halter',
  'Agachamento Sumô com Halter',
  ARRAY['agachamento sumo', 'sumo halter', 'interno de coxa e gluteo'],
  'pernas',
  'LEGS'::exercise_category_enum,
  ARRAY['adutores_abdutores', 'quadriceps', 'gluteos'],
  'Adutores e Quadríceps',
  ARRAY['Glúteo máximo', 'Isquiotibiais'],
  'halteres',
  'iniciante',
  'Fortalecer adutores (parte interna da coxa), quadríceps e glúteos com base ampla que facilita a postura ereta do tronco.',
  3,
  '12-15',
  '/media/videos/agachamento-sumo-halter.mp4',
  '/media/thumbs/agachamento-sumo-halter.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a wide-stance dumbbell sumo squat, front-45 view, toes angled outward 35 degrees, holding dumbbell vertically between legs, highlight on inner thighs, quads and glutes, 4s seamless loop, 24fps.',
  'Afaste os pés bem além da largura dos ombros com as pontas viradas para fora (30° a 40°). Segure um halter pesado na vertical com as duas mãos à frente do corpo.',
  '["Mantendo o tronco ereto, desça dobrando os joelhos sempre alinhados na direção das pontas dos pés.","Leve o halter em direção ao piso sem curvar as costas.","Empurre o chão pelos calcanhares contraindo glúteos e parte interna das coxas ao subir."]'::jsonb,
  '["Deixar os joelhos fecharem para dentro na descida ou subida.","Inclinar demais o tronco para frente levando o halter muito longe do corpo."]'::jsonb,
  'Inspire na descida e expire com força enquanto sobe.'
),
(
  '11111111-1111-4111-8111-000000000080',
  'passada-caminhando-halteres',
  'Passada Caminhando com Halteres',
  ARRAY['passada', 'walking lunge', 'avanco caminhando'],
  'pernas',
  'LEGS'::exercise_category_enum,
  ARRAY['quadriceps', 'gluteos', 'isquiotibiais'],
  'Quadríceps e Glúteo Máximo',
  ARRAY['Glúteo médio', 'Isquiotibiais', 'Core'],
  'halteres',
  'intermediario',
  'Trabalhar força unilateral dinâmica, propulsão de quadril e estabilidade pélvica (glúteo médio) durante o deslocamento.',
  3,
  '10-12 cada perna',
  '/media/videos/passada-caminhando-halteres.mp4',
  '/media/thumbs/passada-caminhando-halteres.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of dumbbell walking lunges from side profile, upright torso, controlled step forward lowering back knee near ground, highlight on quads and glutes, 4s seamless loop, 24fps.',
  'Em pé com espaço livre à frente, segure um halter em cada mão ao lado do corpo, peito aberto e olhar no horizonte.',
  '["Dê um passo firme à frente e dobre ambos os joelhos até cerca de 90°.","Empurre o chão com a perna da frente para avançar trazendo a perna de trás para o próximo passo.","Alterne esquerda e direita mantendo ritmo contínuo e tronco estável."]'::jsonb,
  '["Dar passos curtos demais pressionando a ponta do joelho da frente.","Caminhar na mesma linha estreita perdendo o equilíbrio lateral."]'::jsonb,
  'Inspire ao dar o passo e descer; solte o ar ao impulsionar para cima.'
),
(
  '11111111-1111-4111-8111-000000000081',
  'flexora-em-pe-maquina',
  'Flexora em Pé Unilateral na Máquina',
  ARRAY['flexora em pe', 'flexora vertical', 'posterior unilateral'],
  'pernas',
  'LEGS'::exercise_category_enum,
  ARRAY['isquiotibiais', 'panturrilhas'],
  'Isquiotibiais (Posterior de Coxa)',
  ARRAY['Panturrilha (gastrocnêmio)', 'Glúteo máximo'],
  'maquinas',
  'iniciante',
  'Isolar os isquiotibiais uma perna por vez na posição em pé, corrigindo desequilíbrios musculares sem comprimir a lombar.',
  3,
  '12-15 cada perna',
  '/media/videos/flexora-em-pe-maquina.mp4',
  '/media/thumbs/flexora-em-pe-maquina.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a standing single-leg curl machine, side profile, thigh steady against front pad, curling heel smoothly toward glutes, highlight on hamstrings, 4s seamless loop, 24fps.',
  'Fique em pé apoiando as mãos nas alças, encoste a frente da coxa da perna ativa no apoio frontal e posicione o rolo atrás do tornozelo.',
  '["Mantendo o quadril imóvel e o tronco ereto, dobre o joelho levando o calcanhar para trás e para cima.","Segure 1 segundo no pico contraindo a parte posterior da coxa.","Desça devagar sem deixar a coxa desencostar do apoio e depois troque a perna."]'::jsonb,
  '["Avançar o quadril para frente para conseguir dobrar mais a perna.","Dar trancos rápidos soltando o peso na descida."]'::jsonb,
  'Expire ao dobrar o joelho trazendo o calcanhar para cima e inspire ao descer.'
),
(
  '11111111-1111-4111-8111-000000000082',
  'gluteo-coice-polia',
  'Coice para Glúteos na Polia Baixa',
  ARRAY['gluteo na polia', 'coice no cabo', 'extensao de quadril cabo'],
  'pernas',
  'LEGS'::exercise_category_enum,
  ARRAY['gluteos', 'isquiotibiais'],
  'Glúteo Máximo',
  ARRAY['Glúteo médio e mínimo', 'Isquiotibiais'],
  'maquinas',
  'iniciante',
  'Isolar a extensão do quadril com tensão contínua do cabo para fortalecer e modelar o glúteo máximo sem sobrecarregar joelhos.',
  3,
  '12-15 cada perna',
  '/media/videos/gluteo-coice-polia.mp4',
  '/media/thumbs/gluteo-coice-polia.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of standing cable glute kickbacks with ankle strap, side profile, torso slightly leaned forward, extending working leg smoothly backward without arching lower back, highlight on glutes, 4s seamless loop, 24fps.',
  'Prenda a tornozeleira na polia baixa e coloque no tornozelo. Segure a estrutura da máquina com as duas mãos e incline levemente o tronco.',
  '["Com o abdômen firme, empurre a perna para trás e levemente para cima contraindo o glúteo.","Segure 1 segundo no final da extensão mantendo a lombar parada.","Retorne a perna devagar até alinhar ao lado do pé de apoio e complete o lado."]'::jsonb,
  '["Arquear a lombar jogando a perna alto demais.","Girar o quadril para fora usando impulso."]'::jsonb,
  'Solte o ar ao estender a perna para trás e inspire ao retornar.'
),
(
  '11111111-1111-4111-8111-000000000083',
  'abducao-quadril-solo',
  'Abdução de Quadril Deitado (Glúteo Médio)',
  ARRAY['abducao lateral', 'elevacao lateral de perna', 'gluteo medio solo'],
  'pernas',
  'LEGS'::exercise_category_enum,
  ARRAY['gluteos', 'adutores_abdutores'],
  'Glúteo Médio e Mínimo (Abdutores)',
  ARRAY['Estabilizadores do quadril'],
  'peso_corporal',
  'iniciante',
  'Fortalecer glúteo médio, glúteo mínimo e abdutores no solo para estabilizar o quadril e prevenir valgo dinâmico dos joelhos.',
  3,
  '15-20 cada lado',
  '/media/videos/abducao-quadril-solo.mp4',
  '/media/thumbs/abducao-quadril-solo.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of side-lying hip abduction leg lifts on mat, front-45 view, hips stacked vertically, smoothly raising top straight leg laterally, highlight on glute medius, 4s seamless loop, 24fps.',
  'Deite de lado no colchonete com o corpo alinhado, perna de baixo levemente dobrada para apoio e perna de cima estendida na linha do quadril.',
  '["Eleve a perna de cima lateralmente (cerca de 35° a 45°) mantendo o pé apontado para frente.","Segure 1 segundo no topo sentindo a lateral do glúteo trabalhar.","Desça devagar quase encostando no pé de baixo sem girar o quadril para trás."]'::jsonb,
  '["Virar a ponta do pé para o teto (transfere esforço para a frente da coxa).","Deixar o quadril rolar para trás para levantar a perna mais alto."]'::jsonb,
  'Expire ao elevar a perna e inspire controlando a descida.'
),
(
  '11111111-1111-4111-8111-000000000084',
  'panturrilha-sentado-maquina',
  'Panturrilha Sentado no Banco (Sóleo)',
  ARRAY['panturrilha sentada', 'soleo maquina', 'gemeos sentado'],
  'pernas',
  'LEGS'::exercise_category_enum,
  ARRAY['panturrilhas'],
  'Panturrilhas (Sóleo e Gastrocnêmio)',
  ARRAY['Estabilizadores do tornozelo'],
  'maquinas',
  'iniciante',
  'Focar o músculo sóleo por meio da flexão plantar com joelhos dobrados a 90°, complementando a panturrilha em pé.',
  4,
  '15-20',
  '/media/videos/panturrilha-sentado-maquina.mp4',
  '/media/thumbs/panturrilha-sentado-maquina.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a seated calf raise machine, side profile, knees bent 90 degrees under thigh pad, full ankle stretch at bottom and peak plantarflexion, highlight on soleus and calves, 4s seamless loop, 24fps.',
  'Sente-se na máquina com a ponta dos pés sobre o apoio, calcanhares livres e o estofado travado confortavelmente logo acima dos joelhos.',
  '["Desça os calcanhares devagar até sentir bom alongamento na panturrilha.","Empurre com a ponta dos pés subindo os calcanhares ao máximo possível.","Segure 1 segundo no topo e desça controlando o movimento sem quicar."]'::jsonb,
  '["Fazer repetições curtas e rápidas usando o efeito mola do tendão.","Tirar a ponta dos pés do apoio ou balançar o tronco."]'::jsonb,
  'Expire ao subir os calcanhares e inspire na descida lenta.'
),
(
  '11111111-1111-4111-8111-000000000085',
  'bird-dog-core',
  'Perdigueiro (Bird-Dog para Lombar e Core)',
  ARRAY['perdigueiro', 'bird dog', 'quatro apoios core', 'multifidos'],
  'abdomen',
  'CORE'::exercise_category_enum,
  ARRAY['multifidos', 'eretor_espinha', 'transverso_abdominal'],
  'Multífidos e Eretor da Espinha (Lombar)',
  ARRAY['Transverso abdominal', 'Glúteo máximo'],
  'peso_corporal',
  'iniciante',
  'Ativar os multífidos profundos, eretor da espinha e transverso abdominal para estabilizar a coluna sem compressão vertebral.',
  3,
  '10 cada lado',
  '/media/videos/bird-dog-core.mp4',
  '/media/thumbs/bird-dog-core.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a quadruped bird-dog core exercise on mat, side profile, neutral flat spine, extending opposite arm and leg smoothly without hip twist, highlight on lower back multifidus and core, 4s seamless loop, 24fps.',
  'Apoie mãos abaixo dos ombros e joelhos abaixo do quadril em quatro apoios sobre o colchonete, mantendo a coluna neutra e olhar para o chão.',
  '["Ative o abdômen e estenda simultaneamente o braço direito à frente e a perna esquerda atrás.","Mantenha quadril e ombros nivelados sem girar o tronco por 2 segundos.","Retorne devagar à posição inicial e alterne para o outro par de braço e perna."]'::jsonb,
  '["Subir demais a perna de trás arqueando a lombar.","Girar o quadril para o lado perdendo o alinhamento."]'::jsonb,
  'Expire suavemente enquanto estende braço e perna; inspire ao voltar.'
),
(
  '11111111-1111-4111-8111-000000000086',
  'prancha-toque-ombros',
  'Prancha com Toque nos Ombros',
  ARRAY['prancha toque ombro', 'shoulder tap', 'anti rotacao core'],
  'abdomen',
  'CORE'::exercise_category_enum,
  ARRAY['transverso_abdominal', 'obliquos', 'reto_abdominal'],
  'Transverso Abdominal e Oblíquos',
  ARRAY['Reto abdominal', 'Ombros estabilizadores'],
  'peso_corporal',
  'intermediario',
  'Treinar controle anti-rotação do tronco, exigindo forte trabalho de transverso abdominal e oblíquos ao retirar um apoio do chão.',
  3,
  '12-16 toques',
  '/media/videos/prancha-toque-ombros.mp4',
  '/media/thumbs/prancha-toque-ombros.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of high plank shoulder taps, front-45 angle, feet slightly wider than hips, tapping opposite shoulder slowly without hip sway, highlight on deep abs and obliques, 4s seamless loop, 24fps.',
  'Fique na posição alta de flexão com mãos abaixo dos ombros e pés um pouco mais afastados que o quadril para maior estabilidade.',
  '["Trave abdômen e glúteos para impedir que o quadril balance.","Tire a mão direita do chão e toque suavemente o ombro esquerdo.","Apoie a mão de volta com controle e repita alternando os lados."]'::jsonb,
  '["Balançar o quadril de um lado para o outro a cada toque.","Fazer apressado demais ou deixar a lombar afundar."]'::jsonb,
  'Respire de forma ritmada soltando o ar a cada toque no ombro.'
),
(
  '11111111-1111-4111-8111-000000000087',
  'abdominal-canivete-solo',
  'Abdominal Canivete Alternado',
  ARRAY['abdominal canivete', 'v up alternado', 'remador alternado'],
  'abdomen',
  'CORE'::exercise_category_enum,
  ARRAY['reto_abdominal', 'transverso_abdominal'],
  'Reto Abdominal',
  ARRAY['Transverso abdominal', 'Flexores do quadril'],
  'peso_corporal',
  'intermediario',
  'Integrar a flexão superior do tronco com a elevação controlada da perna para recrutar toda a extensão do reto abdominal.',
  3,
  '12-16',
  '/media/videos/abdominal-canivete-solo.mp4',
  '/media/thumbs/abdominal-canivete-solo.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of alternating single-leg V-up (jackknife) crunch on floor mat, side profile, lifting upper torso and one straight leg smoothly to meet in the middle, highlight on rectus abdominis, 4s seamless loop, 24fps.',
  'Deite de costas no colchonete com as pernas estendidas e os braços esticados acima da cabeça (ou ao lado do corpo para facilitar).',
  '["Eleve simultaneamente o tronco e uma perna estendida levando as mãos em direção ao pé.","Contraia forte o abdômen no encontro mantendo a coluna lombar segura.","Desça devagar sem despencar e repita subindo a outra perna."]'::jsonb,
  '["Usar impulso brusco com os braços jogando o corpo para cima.","Deixar a lombar arquear longe do colchonete quando desce."]'::jsonb,
  'Solte todo o ar ao subir encontrando mão e pé; inspire na descida.'
),
(
  '11111111-1111-4111-8111-000000000088',
  'woodchopper-polia',
  'Rotação de Tronco na Polia (Woodchopper)',
  ARRAY['woodchopper', 'lenhador polia', 'obliquos no cabo', 'rotacao tronco'],
  'abdomen',
  'CORE'::exercise_category_enum,
  ARRAY['obliquos', 'transverso_abdominal'],
  'Oblíquos Internos e Externos',
  ARRAY['Transverso abdominal', 'Ombros estabilizadores'],
  'maquinas',
  'intermediario',
  'Fortalecer oblíquos internos e externos na rotação dinâmica do tronco com resistência progressiva do cabo.',
  3,
  '12 cada lado',
  '/media/videos/woodchopper-polia.mp4',
  '/media/thumbs/woodchopper-polia.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of a standing cable woodchopper rotation, front-45 view, arms straight rotating torso diagonally across body with stable hips, highlight on obliques, 4s seamless loop, 24fps.',
  'Ajuste a polia na altura do peito, fique de lado para o aparelho com pés mais abertos que os ombros e segure o puxador com as duas mãos.',
  '["Com braços quase estendidos e quadril estável, gire o tronco puxando o cabo em diagonal à frente do corpo.","Sinta os oblíquos contraírem segurando 1 segundo no final da rotação.","Retorne devagar controlando o cabo sem deixar o tronco girar além da polia."]'::jsonb,
  '["Puxar dobrando os braços em vez de girar a caixa torácica.","Torcer os joelhos sem acompanhar suavemente com o quadril/pé de trás."]'::jsonb,
  'Expire com força durante a rotação e inspire ao retornar.'
),
(
  '11111111-1111-4111-8111-000000000089',
  'extensao-lombar-banco',
  'Extensão Lombar no Banco Romano (45°)',
  ARRAY['banco romano', 'hiperextensao lombar', 'lombar no aparelho'],
  'costas',
  'CORE'::exercise_category_enum,
  ARRAY['eretor_espinha', 'multifidos'],
  'Eretor da Espinha (Lombar) e Multífidos',
  ARRAY['Glúteo máximo', 'Isquiotibiais'],
  'peso_corporal',
  'iniciante',
  'Fortalecer o eretor da espinha e os multífidos com arco controlado de flexão e extensão da coluna/quadril para blindar a lombar.',
  3,
  '12-15',
  '/media/videos/extensao-lombar-banco.mp4',
  '/media/thumbs/extensao-lombar-banco.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of 45-degree Roman chair back extension, side profile, hip crease right above pad, lowering torso smoothly and rising only to neutral straight line, highlight on lower back erectors, 4s seamless loop, 24fps.',
  'Ajuste o apoio do banco 45° logo abaixo do osso do quadril (permitindo dobrar a cintura livremente), prenda os calcanhares e cruze as mãos no peito.',
  '["Desça o tronco devagar mantendo a coluna alinhada até sentir alongar atrás das coxas e lombar.","Contraia glúteos e lombar para subir o tronco até formar uma linha reta com as pernas.","Pare na linha reta (nunca entorte as costas para trás no topo)."]'::jsonb,
  '["Subir além da linha reta hiperextendendo e comprimindo a lombar.","Apoiar o banco na barriga em vez da dobra do quadril."]'::jsonb,
  'Inspire na descida e solte o ar ao subir até o alinhamento reto.'
),
(
  '11111111-1111-4111-8111-000000000090',
  'prancha-elevacao-perna',
  'Prancha com Elevação Alternada de Perna',
  ARRAY['prancha com perna', 'prancha dinamica', 'core avancado'],
  'abdomen',
  'CORE'::exercise_category_enum,
  ARRAY['transverso_abdominal', 'reto_abdominal', 'eretor_espinha', 'multifidos'],
  'Transverso Abdominal e Reto Abdominal',
  ARRAY['Eretor da espinha', 'Multífidos', 'Glúteo máximo'],
  'peso_corporal',
  'avancado',
  'Desafiar a estabilidade anti-extensão e anti-rotação do core completo (transverso, reto abdominal, lombar e multífidos) com apoio reduzido.',
  3,
  '12-16 alternadas',
  '/media/videos/prancha-elevacao-perna.mp4',
  '/media/thumbs/prancha-elevacao-perna.webp',
  'video',
  '4/3',
  'Clean minimalist biomechanical animation of forearm plank with alternating single-leg lifts, side profile, neutral spine without lower back sag, highlight on deep core and glutes, 4s seamless loop, 24fps.',
  'Assuma a prancha com antebraços apoiados abaixo dos ombros, coluna alinhada e abdômen e glúteos bem contraídos.',
  '["Sem deixar o quadril girar ou a lombar afundar, eleve uma perna estendida alguns centímetros do chão.","Segure 1 segundo apertando abdômen e glúteo e apoie a ponta do pé devagar.","Repita imediatamente com a outra perna mantendo respiração contínua."]'::jsonb,
  '["Subir a perna alto demais arqueando a coluna lombar.","Levantar o quadril em formato de tenda durante a troca de pernas."]'::jsonb,
  'Expire suavemente a cada elevação de perna sem prender o ar.'
)
ON CONFLICT (slug) DO NOTHING;
