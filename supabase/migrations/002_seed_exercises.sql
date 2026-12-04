-- ============================================================================
-- Academia Blindão — Seed Inicial (5 Exercícios Base + Ficha Adaptação Full Body)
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
(
  '11111111-1111-4111-8111-000000000001',
  'agachamento-livre',
  'Agachamento Livre',
  ARRAY['agachamento', 'squat', 'agachamento peso corporal', 'sentar e levantar'],
  'pernas',
  'Quadríceps e Glúteos',
  ARRAY['Posterior de coxa', 'Abdômen (Core)'],
  'peso_corporal',
  'iniciante',
  '/media/videos/agachamento-livre.mp4',
  '/media/thumbs/agachamento-livre.webp',
  'video',
  '4/3',
  'Clean minimalist 3D biomechanical loop animation of a beginner performing a bodyweight squat from a 45-degree side angle, neutral studio lighting, light gray background, subtle coral highlight on quadriceps and glutes, neutral spine, knees tracking over toes, smooth 4-second seamless loop, 24fps.',
  'Fique em pé com os pés na largura dos ombros e pontas dos pés levemente viradas para fora. Mantenha o peito aberto e o olhar à frente.',
  '["Empurre o quadril para trás como se fosse sentar em uma cadeira.", "Desça dobrando os joelhos até as coxas ficarem paralelas ao chão.", "Mantenha os calcanhares sempre firmes no piso durante toda a descida.", "Empurre o chão com os pés para subir até ficar ereto sem travar os joelhos."]'::jsonb,
  '["Deixar os joelhos caírem para dentro ao subir.", "Tirar os calcanhares do chão ou curvar a lombar para frente."]'::jsonb,
  'Inspire fundo ao descer e solte o ar com força enquanto sobe.'
),
(
  '11111111-1111-4111-8111-000000000002',
  'puxada-frontal-polia',
  'Puxada Frontal na Polia',
  ARRAY['puxada frente', 'pulley frente', 'puxada alta', 'costas na maquina'],
  'costas',
  'Dorsal (Costas)',
  ARRAY['Bíceps', 'Parte posterior dos ombros'],
  'maquinas',
  'iniciante',
  '/media/videos/puxada-frontal-polia.mp4',
  '/media/thumbs/puxada-frontal-polia.webp',
  'video',
  '4/3',
  'Clean minimalist 3D biomechanical loop animation of a beginner performing a front lat pulldown on a cable machine from a 45-degree front-side view, neutral studio lighting, light gray background, subtle teal highlight on latissimus dorsi, pulling bar smoothly to upper chest without swinging torso, 4-second seamless loop, 24fps.',
  'Sente-se na máquina com as coxas bem presas sob o apoio e segure a barra com as mãos um pouco mais abertas que os ombros.',
  '["Incline o tronco bem de leve para trás e estufe o peito.", "Puxe a barra para baixo em direção à parte alta do peito, levando os cotovelos para o chão.", "Segure 1 segundo lá embaixo sentindo as costas fecharem.", "Volte a barra devagar controlando o peso até estender quase totalmente os braços."]'::jsonb,
  '["Balançar o tronco para trás usando impulso para puxar o peso.", "Puxar a barra por trás da nuca (sobrecarrega os ombros)."]'::jsonb,
  'Solte o ar ao puxar a barra para o peito e inspire enquanto ela sobe devagar.'
),
(
  '11111111-1111-4111-8111-000000000003',
  'supino-reto-halteres',
  'Supino Reto com Halteres',
  ARRAY['supino', 'supino com halter', 'peito no banco', 'empurrar halteres'],
  'peito',
  'Peitoral Maior',
  ARRAY['Tríceps', 'Ombros (parte da frente)'],
  'halteres',
  'iniciante',
  '/media/videos/supino-reto-halteres.mp4',
  '/media/thumbs/supino-reto-halteres.webp',
  'video',
  '4/3',
  'Clean minimalist 3D biomechanical loop animation of a beginner performing a flat dumbbell bench press from a 45-degree angle, neutral studio lighting, light gray background, subtle coral highlight on pectoralis major, elbows at 45 degrees from torso, controlled descent and press, 4-second seamless loop, 24fps.',
  'Deite-se de costas no banco reto com os pés firmes no chão. Segure um halter em cada mão na linha do peito, com os cotovelos dobrados.',
  '["Empurre os dois halteres para cima até quase esticar os braços, sem bater um peso no outro.", "Desça os halteres devagar abrindo os cotovelos em um ângulo confortável (nem totalmente abertos nem colados ao corpo).", "Pare quando os halteres chegarem na linha do peito e suba novamente com controle."]'::jsonb,
  '["Abrir os cotovelos alinhados na altura dos ombros (gera dor articular).", "Tirar o quadril do banco ou deixar os punhos dobrarem para trás."]'::jsonb,
  'Inspire enquanto desce os halteres e expire ao empurrá-los para cima.'
),
(
  '11111111-1111-4111-8111-000000000004',
  'desenvolvimento-ombros-halteres',
  'Desenvolvimento de Ombros com Halteres',
  ARRAY['desenvolvimento', 'ombro sentado', 'empurrar acima da cabeca', 'shoulder press'],
  'ombros',
  'Deltóide (Ombros)',
  ARRAY['Tríceps', 'Trapézio superior'],
  'halteres',
  'iniciante',
  '/media/videos/desenvolvimento-ombros-halteres.mp4',
  '/media/thumbs/desenvolvimento-ombros-halteres.webp',
  'video',
  '4/3',
  'Clean minimalist 3D biomechanical loop animation of a beginner performing a seated dumbbell shoulder press with back support, 45-degree front view, neutral studio lighting, light gray background, subtle highlight on deltoids, neutral lower back against backrest, 4-second seamless loop, 24fps.',
  'Sente-se em um banco com encosto reto, pés firmes no chão e costas apoiadas. Posicione os halteres na altura das orelhas com as palmas voltadas para frente.',
  '["Contraia o abdômen para manter a lombar apoiada no encosto.", "Empurre os halteres para cima até os braços ficarem quase estendidos acima da cabeça.", "Desça devagar e com controle de volta à altura das orelhas."]'::jsonb,
  '["Arquear demais a lombar desencostando as costas do banco.", "Bater os halteres no topo ou travar os cotovelos com impacto."]'::jsonb,
  'Solte o ar ao empurrar os halteres para cima e inspire na descida.'
),
(
  '11111111-1111-4111-8111-000000000005',
  'prancha-abdominal',
  'Prancha Abdominal',
  ARRAY['prancha', 'plank', 'abdomen parado', 'prancha isometrica'],
  'abdomen',
  'Abdômen (Core)',
  ARRAY['Lombar', 'Ombros', 'Glúteos'],
  'peso_corporal',
  'iniciante',
  '/media/videos/prancha-abdominal.mp4',
  '/media/thumbs/prancha-abdominal.webp',
  'video',
  '4/3',
  'Clean minimalist 3D biomechanical loop animation of a beginner holding a forearm plank from a clean side profile, neutral studio lighting, light gray background, subtle highlight on abdominal core, straight line from head to heels, subtle breathing motion, 4-second seamless loop, 24fps.',
  'Apoie os antebraços e as pontas dos pés no colchonete, deixando os cotovelos exatamente abaixo dos ombros.',
  '["Eleve o quadril formando uma linha reta da cabeça até os calcanhares.", "Aperte o abdômen e os glúteos como se fosse receber um leve toque na barriga.", "Mantenha o olhar voltado para o chão entre as mãos para não forçar o pescoço.", "Segure a posição pelo tempo definido respirando normalmente."]'::jsonb,
  '["Deixar a barriga e o quadril caírem para baixo (machuca a lombar).", "Levantar demais o bumbum ou prender a respiração."]'::jsonb,
  'Respire de forma contínua e calma pelo nariz e pela boca — nunca prenda o ar.'
)
ON CONFLICT (slug) DO NOTHING;

-- Ficha Pronta para Iniciantes: Adaptação Full Body
INSERT INTO public.workouts (id, user_id, is_template, name, description, target_level, sort_order)
VALUES (
  '22222222-2222-4222-8222-000000000001',
  NULL,
  TRUE,
  'Adaptação Full Body (Iniciante)',
  'Treino completo de corpo inteiro ideal para as primeiras semanas de academia. Foco em aprender os movimentos básicos com segurança.',
  'iniciante',
  1
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.workout_exercises (workout_id, exercise_id, position, sets, reps, rest_seconds, notes)
VALUES
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000001', 0, 3, '12', 60, 'Foque em descer devagar e manter os calcanhares no chão.'),
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000003', 1, 3, '12', 60, 'Comece com halteres leves para sentir o peitoral trabalhar.'),
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000002', 2, 3, '12', 60, 'Puxe com os cotovelos sem jogar o corpo para trás.'),
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000004', 3, 3, '10-12', 60, 'Mantenha as costas encostadas no banco o tempo todo.'),
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000005', 4, 3, '30s', 60, 'Se cansar a lombar, apoie os joelhos no chão.');
