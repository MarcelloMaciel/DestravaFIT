import {
  ExerciseSchema,
  inferDefaultCategory,
  inferDefaultSpecificMuscles,
  type Exercise,
  type JointConcern,
  type MovementPattern,
} from '@/domain/models/exercise';
import { EXISTING_EXERCISES_ENRICHMENT } from './existingExerciseEnrichment';
import { EXTRA_40_EXERCISES } from './seedExercisesExtra';
import { NEW_30_EXERCISES } from './seedExercisesNew30';

const BASE_METADATA_ENRICHMENT: Record<
  string,
  { jointCaution: JointConcern[]; movementPattern: MovementPattern }
> = {
  'agachamento-livre': { jointCaution: ['joelhos'], movementPattern: 'agachar' },
  'puxada-frontal-polia': { jointCaution: [], movementPattern: 'puxar' },
  'supino-reto-halteres': { jointCaution: [], movementPattern: 'empurrar' },
  'desenvolvimento-ombros-halteres': { jointCaution: ['ombros'], movementPattern: 'empurrar' },
  'prancha-abdominal': { jointCaution: [], movementPattern: 'core' },
  'flexao-de-bracos': { jointCaution: ['ombros'], movementPattern: 'empurrar' },
  'supino-reto-barra': { jointCaution: ['ombros'], movementPattern: 'empurrar' },
  'supino-maquina-articulado': { jointCaution: [], movementPattern: 'empurrar' },
  'remada-baixa-polia': { jointCaution: [], movementPattern: 'puxar' },
  'remada-unilateral-halter': { jointCaution: [], movementPattern: 'puxar' },
  'remada-curvada-barra': { jointCaution: ['lombar'], movementPattern: 'puxar' },
  'leg-press-45': { jointCaution: [], movementPattern: 'agachar' },
  'cadeira-extensora': { jointCaution: ['joelhos'], movementPattern: 'isolado' },
  'afundo-halteres': { jointCaution: ['joelhos'], movementPattern: 'agachar' },
  'agachamento-barra-livre': { jointCaution: ['joelhos', 'lombar'], movementPattern: 'agachar' },
  'elevacao-lateral-halteres': { jointCaution: [], movementPattern: 'isolado' },
  'rosca-direta-barra': { jointCaution: [], movementPattern: 'isolado' },
  'triceps-polia-corda': { jointCaution: [], movementPattern: 'isolado' },
  'rosca-alternada-halteres': { jointCaution: [], movementPattern: 'isolado' },
  'abdominal-supra-solo': { jointCaution: [], movementPattern: 'core' },
};

const RAW_EXERCISES: Omit<
  Exercise,
  | 'jointCaution'
  | 'movementPattern'
  | 'category'
  | 'specificMuscles'
  | 'functionObjective'
  | 'recommendedSets'
  | 'recommendedReps'
>[] = [
  {
    id: '11111111-1111-4111-8111-000000000001',
    slug: 'agachamento-livre',
    name: 'Agachamento Livre',
    popularNames: ['agachamento', 'squat', 'sentar e levantar', 'agachamento sem peso'],
    muscleGroup: 'pernas',
    primaryMuscle: 'Quadríceps e Glúteos',
    secondaryMuscles: ['Posterior de coxa', 'Abdômen (Core)'],
    equipment: 'peso_corporal',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/agachamento-livre.mp4',
    thumbnailUrl: '/media/thumbs/agachamento-livre.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a beginner performing a bodyweight squat at 45-degree side angle, neutral studio lighting, light neutral background, subtle highlight on quadriceps and glutes, neutral spine, knees tracking over toes, 4s seamless loop, 24fps.',
    startingPosition:
      'Fique em pé com os pés na largura dos ombros e pontas levemente viradas para fora. Peito aberto e olhar à frente.',
    movementSteps: [
      'Empurre o quadril para trás como se fosse sentar em uma cadeira.',
      'Desça dobrando os joelhos até as coxas ficarem paralelas ao chão.',
      'Mantenha os calcanhares sempre firmes no piso durante toda a descida.',
      'Empurre o chão com os pés para subir até ficar ereto sem travar os joelhos.',
    ],
    commonMistakes: [
      'Deixar os joelhos caírem para dentro ao subir.',
      'Tirar os calcanhares do chão ou curvar a lombar para frente.',
    ],
    breathingTip: 'Inspire fundo ao descer e solte o ar com força enquanto sobe.',
  },
  {
    id: '11111111-1111-4111-8111-000000000002',
    slug: 'puxada-frontal-polia',
    name: 'Puxada Frontal na Polia',
    popularNames: ['puxada frente', 'pulley frente', 'puxada alta', 'costas na maquina'],
    muscleGroup: 'costas',
    primaryMuscle: 'Dorsal (Costas)',
    secondaryMuscles: ['Bíceps', 'Ombros posteriores'],
    equipment: 'maquinas',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/puxada-frontal-polia.mp4',
    thumbnailUrl: '/media/thumbs/puxada-frontal-polia.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a beginner performing a front lat pulldown on cable machine, 45-degree front-side angle, neutral studio lighting, subtle highlight on latissimus dorsi, pulling bar to upper chest with stable torso, 4s seamless loop, 24fps.',
    startingPosition:
      'Sente-se com as coxas firmes sob o apoio e segure a barra com as mãos um pouco mais abertas que a largura dos ombros.',
    movementSteps: [
      'Incline o tronco bem de leve para trás e estufe o peito.',
      'Puxe a barra em direção à parte alta do peito levando os cotovelos para baixo.',
      'Segure 1 segundo embaixo sentindo as costas fecharem.',
      'Volte a barra devagar controlando o peso até quase esticar os braços.',
    ],
    commonMistakes: [
      'Jogar o corpo para trás usando impulso para puxar a carga.',
      'Puxar a barra por trás da nuca (força demais os ombros).',
    ],
    breathingTip: 'Solte o ar ao puxar a barra para o peito e inspire enquanto ela sobe devagar.',
  },
  {
    id: '11111111-1111-4111-8111-000000000003',
    slug: 'supino-reto-halteres',
    name: 'Supino Reto com Halteres',
    popularNames: ['supino', 'supino halter', 'peito no banco', 'empurrar halteres'],
    muscleGroup: 'peito',
    primaryMuscle: 'Peitoral Maior',
    secondaryMuscles: ['Tríceps', 'Ombros frontais'],
    equipment: 'halteres',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/supino-reto-halteres.mp4',
    thumbnailUrl: '/media/thumbs/supino-reto-halteres.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a beginner performing a flat dumbbell bench press, 45-degree side view, subtle highlight on pectoralis major, elbows angled 45 degrees from torso, feet flat on floor, 4s seamless loop, 24fps.',
    startingPosition:
      'Deite-se de costas no banco reto com os pés firmes no chão. Segure um halter em cada mão na linha do peito.',
    movementSteps: [
      'Empurre os dois halteres para cima até quase esticar os braços, sem bater um no outro.',
      'Desça os halteres devagar mantendo os cotovelos em ângulo confortável (levemente fechados).',
      'Pare quando os pesos chegarem na linha do peito e suba novamente com controle.',
    ],
    commonMistakes: [
      'Abrir os cotovelos totalmente na linha dos ombros (pode gerar dor).',
      'Tirar o quadril do banco ou deixar os punhos dobrarem para trás.',
    ],
    breathingTip: 'Inspire enquanto desce os halteres e expire ao empurrá-los para cima.',
  },
  {
    id: '11111111-1111-4111-8111-000000000004',
    slug: 'desenvolvimento-ombros-halteres',
    name: 'Desenvolvimento de Ombros com Halteres',
    popularNames: ['desenvolvimento', 'ombro sentado', 'shoulder press', 'empurrar cima'],
    muscleGroup: 'ombros',
    primaryMuscle: 'Deltóide (Ombros)',
    secondaryMuscles: ['Tríceps', 'Trapézio superior'],
    equipment: 'halteres',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/desenvolvimento-ombros-halteres.mp4',
    thumbnailUrl: '/media/thumbs/desenvolvimento-ombros-halteres.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a beginner performing a seated dumbbell overhead shoulder press with back support, 45-degree front view, subtle highlight on deltoids, neutral lower back against pad, 4s seamless loop, 24fps.',
    startingPosition:
      'Sente-se no banco com encosto reto, pés firmes no chão e costas apoiadas. Halteres na altura das orelhas com palmas para frente.',
    movementSteps: [
      'Contraia o abdômen para manter a lombar colada ao encosto.',
      'Empurre os halteres para cima até quase estender totalmente os braços.',
      'Desça com controle até os halteres voltarem à altura das orelhas.',
    ],
    commonMistakes: [
      'Arquear demais a lombar desencostando as costas do banco.',
      'Bater os halteres no topo ou travar os cotovelos com impacto.',
    ],
    breathingTip: 'Solte o ar ao empurrar para cima e inspire enquanto desce.',
  },
  {
    id: '11111111-1111-4111-8111-000000000005',
    slug: 'prancha-abdominal',
    name: 'Prancha Abdominal',
    popularNames: ['prancha', 'plank', 'abdomen parado', 'isometria abdomen'],
    muscleGroup: 'abdomen',
    primaryMuscle: 'Abdômen (Core)',
    secondaryMuscles: ['Lombar', 'Glúteos', 'Ombros'],
    equipment: 'peso_corporal',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/prancha-abdominal.mp4',
    thumbnailUrl: '/media/thumbs/prancha-abdominal.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a beginner holding a forearm plank from side profile, neutral studio lighting, subtle highlight on abdominal core, straight line from head to heels, subtle breathing cue, 4s seamless loop, 24fps.',
    startingPosition:
      'Apoie os antebraços e as pontas dos pés no colchonete, deixando os cotovelos exatamente abaixo dos ombros.',
    movementSteps: [
      'Eleve o quadril formando uma linha reta da cabeça até os calcanhares.',
      'Aperte o abdômen e os glúteos para estabilizar a coluna.',
      'Olhe para o chão entre as mãos para manter o pescoço alinhado.',
      'Segure firme pelo tempo definido sem deixar o quadril cair.',
    ],
    commonMistakes: [
      'Deixar a barriga e o quadril caírem para baixo (sobrecarrega a lombar).',
      'Levantar demais o quadril ou prender a respiração.',
    ],
    breathingTip: 'Respire de forma contínua e controlada — nunca prenda o ar.',
  },
  {
    id: '11111111-1111-4111-8111-000000000006',
    slug: 'flexao-de-bracos',
    name: 'Flexão de Braços',
    popularNames: ['flexao', 'apoio no chao', 'push up', 'peito no chao'],
    muscleGroup: 'peito',
    primaryMuscle: 'Peitoral Maior',
    secondaryMuscles: ['Tríceps', 'Ombros', 'Abdômen'],
    equipment: 'peso_corporal',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/flexao-de-bracos.mp4',
    thumbnailUrl: '/media/thumbs/flexao-de-bracos.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a beginner performing a controlled push-up from side 45-degree angle, straight torso alignment, highlight on chest and triceps, 4s seamless loop, 24fps.',
    startingPosition:
      'Apoie as mãos no chão um pouco mais abertas que os ombros e mantenha o corpo reto. Se estiver difícil, apoie os joelhos no colchonete.',
    movementSteps: [
      'Contraia o abdômen para manter o tronco firme como uma prancha.',
      'Desça dobrando os cotovelos levemente apontados para trás até o peito se aproximar do chão.',
      'Empurre o chão com firmeza voltando à posição inicial.',
    ],
    commonMistakes: [
      'Deixar o quadril cair antes do peito.',
      'Abrir os cotovelos totalmente para os lados na altura das orelhas.',
    ],
    breathingTip: 'Inspire enquanto desce o corpo e solte o ar ao empurrar para cima.',
  },
  {
    id: '11111111-1111-4111-8111-000000000007',
    slug: 'supino-reto-barra',
    name: 'Supino Reto com Barra',
    popularNames: ['supino barra', 'supino reto', 'peito na barra', 'bench press'],
    muscleGroup: 'peito',
    primaryMuscle: 'Peitoral Maior',
    secondaryMuscles: ['Tríceps', 'Deltóide anterior'],
    equipment: 'barra',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/supino-reto-barra.mp4',
    thumbnailUrl: '/media/thumbs/supino-reto-barra.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a beginner performing a flat barbell bench press, side 45-degree view, controlled bar path to mid-chest, highlight on chest muscles, 4s seamless loop, 24fps.',
    startingPosition:
      'Deite no banco reto com os olhos alinhados sob a barra, pés firmes no chão e mãos segurando a barra pouco além da largura dos ombros.',
    movementSteps: [
      'Retire a barra do suporte e estabilize-a acima do peito com os braços estendidos.',
      'Desça a barra devagar em direção à parte média do peito com os cotovelos levemente fechados.',
      'Toque levemente a linha do peito sem quicar e empurre de volta para cima.',
    ],
    commonMistakes: [
      'Bater a barra no peito para pegar impulso.',
      'Descer a barra na altura do pescoço em vez do meio do peito.',
    ],
    breathingTip: 'Inspire na descida da barra e expire ao empurrar para cima.',
  },
  {
    id: '11111111-1111-4111-8111-000000000008',
    slug: 'supino-maquina-articulado',
    name: 'Supino Máquina Sentado',
    popularNames: ['supino maquina', 'chest press', 'peito sentado', 'supino articulado'],
    muscleGroup: 'peito',
    primaryMuscle: 'Peitoral Maior',
    secondaryMuscles: ['Tríceps', 'Ombros frontais'],
    equipment: 'maquinas',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/supino-maquina-articulado.mp4',
    thumbnailUrl: '/media/thumbs/supino-maquina-articulado.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a beginner performing a seated chest press machine exercise, 45-degree angle, shoulders back against pad, highlight on pectoralis major, 4s seamless loop, 24fps.',
    startingPosition:
      'Ajuste o banco para que as alças fiquem na altura do meio do peito. Apoie bem costas e cabeça no encosto.',
    movementSteps: [
      'Segure as alças firmemente mantendo os punhos retos.',
      'Empurre para frente até quase esticar totalmente os braços.',
      'Volte devagar controlando o peso até sentir leve alongamento no peitoral.',
    ],
    commonMistakes: [
      'Desencostar os ombros do banco ao empurrar para frente.',
      'Ajustar o banco muito baixo, elevando os ombros até as orelhas.',
    ],
    breathingTip: 'Expire ao empurrar as alças para frente e inspire ao voltar.',
  },
  {
    id: '11111111-1111-4111-8111-000000000009',
    slug: 'remada-baixa-polia',
    name: 'Remada Baixa na Polia',
    popularNames: ['remada baixa', 'remada sentada', 'remada triangulo', 'costas cabo'],
    muscleGroup: 'costas',
    primaryMuscle: 'Meio das Costas e Dorsal',
    secondaryMuscles: ['Bíceps', 'Lombar estabilizadora'],
    equipment: 'maquinas',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/remada-baixa-polia.mp4',
    thumbnailUrl: '/media/thumbs/remada-baixa-polia.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a seated cable low row exercise, side-45 view, upright spine, pulling handle to lower ribs while squeezing shoulder blades, highlight on mid-back and lats, 4s seamless loop, 24fps.',
    startingPosition:
      'Sente-se com os pés apoiados na plataforma, joelhos levemente dobrados e coluna reta segurando o puxador.',
    movementSteps: [
      'Puxe o pegador em direção à barriga mantendo os cotovelos próximos ao corpo.',
      'Aproxime as escápulas (como se apertasse um lápis no meio das costas) por 1 segundo.',
      'Estenda os braços de volta devagar sem arredondar a coluna.',
    ],
    commonMistakes: [
      'Balançar o tronco para frente e para trás como um remo de barco.',
      'Encolher os ombros em direção às orelhas durante a puxada.',
    ],
    breathingTip: 'Solte o ar ao puxar para o abdômen e inspire ao retornar.',
  },
  {
    id: '11111111-1111-4111-8111-000000000010',
    slug: 'remada-unilateral-halter',
    name: 'Remada Unilateral com Halter',
    popularNames: ['remada serrote', 'serrote', 'costas com halter', 'remada no banco'],
    muscleGroup: 'costas',
    primaryMuscle: 'Dorsal (Costas)',
    secondaryMuscles: ['Bíceps', 'Meio das costas'],
    equipment: 'halteres',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/remada-unilateral-halter.mp4',
    thumbnailUrl: '/media/thumbs/remada-unilateral-halter.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a one-arm dumbbell row supported on a flat bench, side profile, neutral flat back, pulling dumbbell toward hip, highlight on latissimus dorsi, 4s seamless loop, 24fps.',
    startingPosition:
      'Apoie um joelho e a mão do mesmo lado em um banco reto, deixando as costas retas e paralelas ao chão. Segure o halter com a outra mão.',
    movementSteps: [
      'Puxe o halter levando o cotovelo para cima e ligeiramente em direção ao quadril.',
      'Mantenha o tronco parado sem girar os ombros para o lado.',
      'Desça o halter devagar até estender o braço e repita antes de trocar o lado.',
    ],
    commonMistakes: [
      'Torcer a coluna para puxar um peso pesado demais.',
      'Arredondar a lombar ou olhar muito para cima forçando o pescoço.',
    ],
    breathingTip: 'Expire ao puxar o halter para cima e inspire ao descer.',
  },
  {
    id: '11111111-1111-4111-8111-000000000011',
    slug: 'remada-curvada-barra',
    name: 'Remada Curvada com Barra',
    popularNames: ['remada barra', 'remada curvada', 'costas com barra'],
    muscleGroup: 'costas',
    primaryMuscle: 'Dorsal e Meio das Costas',
    secondaryMuscles: ['Bíceps', 'Lombar', 'Posterior de ombro'],
    equipment: 'barra',
    difficulty: 'intermediario',
    mediaUrl: '/media/videos/remada-curvada-barra.mp4',
    thumbnailUrl: '/media/thumbs/remada-curvada-barra.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a bent-over barbell row at 45-degree side angle, flat neutral back, slight knee bend, pulling barbell toward belly button, highlight on back muscles, 4s seamless loop, 24fps.',
    startingPosition:
      'Em pé, pés na largura dos ombros e joelhos levemente dobrados. Incline o tronco para frente mantendo as costas totalmente retas e segure a barra.',
    movementSteps: [
      'Trave o abdômen para proteger a lombar.',
      'Puxe a barra rente às pernas em direção ao umbigo levando os cotovelos para trás.',
      'Segure brevemente no topo e desça a barra de forma controlada.',
    ],
    commonMistakes: [
      'Curvar a coluna lombar (forma de "C") — se acontecer, reduza a carga.',
      'Ficar em pé demais transformando a remada em um encolhimento.',
    ],
    breathingTip: 'Expire ao puxar a barra para o umbigo e inspire na descida.',
  },
  {
    id: '11111111-1111-4111-8111-000000000012',
    slug: 'leg-press-45',
    name: 'Leg Press 45°',
    popularNames: ['leg press', 'leg 45', 'empurrar pernas', 'maquina de perna'],
    muscleGroup: 'pernas',
    primaryMuscle: 'Quadríceps e Glúteos',
    secondaryMuscles: ['Posterior de coxa'],
    equipment: 'maquinas',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/leg-press-45.mp4',
    thumbnailUrl: '/media/thumbs/leg-press-45.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a 45-degree leg press machine exercise, side view, lower back pressed firmly into seat pad, knees not locking at top, highlight on quadriceps and glutes, 4s seamless loop, 24fps.',
    startingPosition:
      'Sente-se apoiando totalmente lombar e glúteos no encosto. Posicione os pés no meio da plataforma na largura dos ombros e destrave a máquina.',
    movementSteps: [
      'Desça a plataforma dobrando os joelhos em direção ao peito sem tirar o quadril do banco.',
      'Pare quando os joelhos formarem cerca de 90 graus.',
      'Empurre a plataforma com a planta inteira dos pés sem travar os joelhos no final.',
    ],
    commonMistakes: [
      'Esticar e travar os joelhos totalmente no topo do movimento.',
      'Deixar o quadril levantar do assento no final da descida.',
    ],
    breathingTip: 'Inspire ao descer a plataforma e expire ao empurrar para cima.',
  },
  {
    id: '11111111-1111-4111-8111-000000000013',
    slug: 'cadeira-extensora',
    name: 'Cadeira Extensora',
    popularNames: ['extensora', 'frente da coxa', 'quadriceps maquina'],
    muscleGroup: 'pernas',
    primaryMuscle: 'Quadríceps (Frente da Coxa)',
    secondaryMuscles: [],
    equipment: 'maquinas',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/cadeira-extensora.mp4',
    thumbnailUrl: '/media/thumbs/cadeira-extensora.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a seated leg extension machine exercise, side profile, knees aligned with machine pivot, smooth extension and slow descent, highlight on quadriceps, 4s seamless loop, 24fps.',
    startingPosition:
      'Ajuste o encosto para que a parte de trás dos joelhos fique alinhada à borda do assento e o rolo apoiado logo acima dos tornozelos.',
    movementSteps: [
      'Segure as alças laterais mantendo o quadril colado no banco.',
      'Estenda os joelhos elevando as pernas de forma controlada até quase esticá-las.',
      'Segure 1 segundo no topo contraindo a frente da coxa e desça devagar.',
    ],
    commonMistakes: [
      'Chutar o peso com impulso balançando o corpo.',
      'Soltar a carga de uma vez na descida.',
    ],
    breathingTip: 'Expire ao esticar as pernas e inspire na descida lenta.',
  },
  {
    id: '11111111-1111-4111-8111-000000000014',
    slug: 'afundo-halteres',
    name: 'Afundo com Halteres',
    popularNames: ['afundo', 'passada', 'lunge', 'agachamento unilateral'],
    muscleGroup: 'pernas',
    primaryMuscle: 'Quadríceps e Glúteos',
    secondaryMuscles: ['Posterior de coxa', 'Equilíbrio do Core'],
    equipment: 'halteres',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/afundo-halteres.mp4',
    thumbnailUrl: '/media/thumbs/afundo-halteres.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a static dumbbell split squat lunge from side angle, upright torso, back knee lowering softly toward floor, highlight on front quad and glutes, 4s seamless loop, 24fps.',
    startingPosition:
      'Em pé com um halter em cada mão ao lado do corpo, dê um passo largo à frente deixando o pé de trás apoiado na ponta dos dedos.',
    movementSteps: [
      'Desça o corpo reto para baixo dobrando os dois joelhos até formar cerca de 90 graus.',
      'Aproxime o joelho de trás do chão suavemente sem bater.',
      'Empurre o chão com o calcanhar da perna da frente para subir.',
    ],
    commonMistakes: [
      'Tirar o calcanhar da perna da frente do chão.',
      'Deixar os pés em linha reta (como corda bamba), perdendo o equilíbrio.',
    ],
    breathingTip: 'Inspire enquanto desce e solte o ar ao subir.',
  },
  {
    id: '11111111-1111-4111-8111-000000000015',
    slug: 'agachamento-barra-livre',
    name: 'Agachamento com Barra',
    popularNames: ['agachamento barra', 'agachamento costas', 'back squat'],
    muscleGroup: 'pernas',
    primaryMuscle: 'Quadríceps e Glúteos',
    secondaryMuscles: ['Posterior de coxa', 'Core e Lombar'],
    equipment: 'barra',
    difficulty: 'intermediario',
    mediaUrl: '/media/videos/agachamento-barra-livre.mp4',
    thumbnailUrl: '/media/thumbs/agachamento-barra-livre.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a barbell back squat at 45-degree side view, bar resting safely on upper traps not neck, neutral spine, knees tracking toes, highlight on quads and glutes, 4s seamless loop, 24fps.',
    startingPosition:
      'Apoie a barra sobre os músculos altos das costas (nunca no osso do pescoço), retire do suporte e deixe os pés na largura dos ombros.',
    movementSteps: [
      'Encha o pulmão de ar, trave o abdômen e empurre o quadril para trás.',
      'Desça com controle mantendo o peito aberto e os pés inteiros no chão.',
      'Empurre o chão com força para subir mantendo os joelhos alinhados aos pés.',
    ],
    commonMistakes: [
      'Apoiar a barra diretamente sobre as vértebras do pescoço.',
      'Inclinar demais o tronco para frente perdendo a postura da lombar.',
    ],
    breathingTip: 'Inspire e trave o abdômen antes de descer; solte o ar na subida.',
  },
  {
    id: '11111111-1111-4111-8111-000000000016',
    slug: 'elevacao-lateral-halteres',
    name: 'Elevação Lateral com Halteres',
    popularNames: ['elevacao lateral', 'ombro lateral', 'abrir bracos halter'],
    muscleGroup: 'ombros',
    primaryMuscle: 'Deltóide Lateral (Ombros)',
    secondaryMuscles: ['Trapézio'],
    equipment: 'halteres',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/elevacao-lateral-halteres.mp4',
    thumbnailUrl: '/media/thumbs/elevacao-lateral-halteres.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of standing dumbbell lateral raises, front 45-degree view, slight bend in elbows, raising dumbbells to shoulder height without shrugging, highlight on lateral deltoids, 4s seamless loop, 24fps.',
    startingPosition:
      'Fique em pé com postura ereta e um halter leve em cada mão ao lado das coxas, cotovelos levemente destravados.',
    movementSteps: [
      'Eleve os braços para os lados até os halteres chegarem na altura dos ombros.',
      'Imagine empurrar as paredes laterais com os cotovelos, sem encolher o pescoço.',
      'Desça os halteres bem devagar resistindo à gravidade.',
    ],
    commonMistakes: [
      'Usar peso demais e balançar o corpo para levantar os braços.',
      'Subir os halteres muito acima da linha dos ombros.',
    ],
    breathingTip: 'Expire ao elevar os braços e inspire enquanto desce devagar.',
  },
  {
    id: '11111111-1111-4111-8111-000000000017',
    slug: 'rosca-direta-barra',
    name: 'Rosca Direta com Barra',
    popularNames: ['rosca direta', 'biceps barra', 'rosca biceps'],
    muscleGroup: 'bracos',
    primaryMuscle: 'Bíceps (Frente do Braço)',
    secondaryMuscles: ['Antebraço'],
    equipment: 'barra',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/rosca-direta-barra.mp4',
    thumbnailUrl: '/media/thumbs/rosca-direta-barra.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of standing barbell bicep curl from 45-degree side angle, elbows pinned close to ribs, no lower back swing, highlight on biceps, 4s seamless loop, 24fps.',
    startingPosition:
      'Fique em pé segurando a barra com as palmas para cima na largura dos ombros e os cotovelos próximos às laterais do corpo.',
    movementSteps: [
      'Dobre os cotovelos trazendo a barra em direção aos ombros sem tirar os cotovelos do lugar.',
      'Aperte o bíceps por 1 segundo no topo.',
      'Desça a barra devagar até quase esticar totalmente os braços.',
    ],
    commonMistakes: [
      'Jogar a lombar para trás para dar impulso na subida.',
      'Avançar os cotovelos muito para frente roubando o esforço do bíceps.',
    ],
    breathingTip: 'Expire ao subir a barra e inspire enquanto desce com controle.',
  },
  {
    id: '11111111-1111-4111-8111-000000000018',
    slug: 'triceps-polia-corda',
    name: 'Tríceps na Polia com Corda',
    popularNames: ['triceps corda', 'triceps pulley', 'tchauzinho na polia', 'parte de tras do braco'],
    muscleGroup: 'bracos',
    primaryMuscle: 'Tríceps (Trás do Braço)',
    secondaryMuscles: ['Antebraço'],
    equipment: 'maquinas',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/triceps-polia-corda.mp4',
    thumbnailUrl: '/media/thumbs/triceps-polia-corda.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of cable rope triceps pushdown, 45-degree side view, elbows locked by sides, extending forearms down and spreading rope at bottom, highlight on triceps, 4s seamless loop, 24fps.',
    startingPosition:
      'De frente para a polia alta, segure as pontas da corda, incline o tronco bem de leve e cole os cotovelos nas laterais das costelas.',
    movementSteps: [
      'Empurre a corda para baixo esticando os braços e abrindo levemente as mãos no final.',
      'Mantenha os cotovelos parados ao lado do corpo durante todo o movimento.',
      'Volte devagar até os antebraços passarem um pouco dos 90 graus.',
    ],
    commonMistakes: [
      'Mexer os ombros e cotovelos para cima e para baixo em vez de dobrar só os braços.',
      'Jogar o peso do corpo sobre a corda para conseguir descer.',
    ],
    breathingTip: 'Solte o ar ao empurrar a corda para baixo e inspire na subida.',
  },
  {
    id: '11111111-1111-4111-8111-000000000019',
    slug: 'rosca-alternada-halteres',
    name: 'Rosca Alternada com Halteres',
    popularNames: ['rosca alternada', 'biceps halter', 'biceps alternado'],
    muscleGroup: 'bracos',
    primaryMuscle: 'Bíceps (Frente do Braço)',
    secondaryMuscles: ['Antebraço'],
    equipment: 'halteres',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/rosca-alternada-halteres.mp4',
    thumbnailUrl: '/media/thumbs/rosca-alternada-halteres.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of standing alternating dumbbell bicep curls, front 45-degree view, steady torso, controlled curl one arm at a time, highlight on biceps, 4s seamless loop, 24fps.',
    startingPosition:
      'Em pé com postura ereta, segure um halter em cada mão ao lado do corpo com as palmas voltadas para as coxas.',
    movementSteps: [
      'Suba um halter girando a palma para cima até chegar perto do ombro.',
      'Mantenha o cotovelo firme próximo ao tronco e o corpo parado.',
      'Desça devagar girando de volta e repita o movimento com o outro braço.',
    ],
    commonMistakes: [
      'Balançar os ombros para ajudar a levantar o halter.',
      'Soltar o peso rápido demais na descida.',
    ],
    breathingTip: 'Expire ao dobrar o braço subindo o halter e inspire ao descer.',
  },
  {
    id: '11111111-1111-4111-8111-000000000020',
    slug: 'abdominal-supra-solo',
    name: 'Abdominal Supra no Solo',
    popularNames: ['abdominal', 'abdominal tradicional', 'crunch', 'barriga no colchonete'],
    muscleGroup: 'abdomen',
    primaryMuscle: 'Reto Abdominal',
    secondaryMuscles: [],
    equipment: 'peso_corporal',
    difficulty: 'iniciante',
    mediaUrl: '/media/videos/abdominal-supra-solo.mp4',
    thumbnailUrl: '/media/thumbs/abdominal-supra-solo.webp',
    mediaType: 'video',
    aspectRatio: '4/3',
    fallbackPrompt:
      'Clean minimalist biomechanical animation of a floor abdominal crunch from side profile, knees bent feet flat, fingertips lightly near ears without pulling neck, curling upper shoulders off mat, highlight on upper abs, 4s seamless loop, 24fps.',
    startingPosition:
      'Deite-se de costas no colchonete com joelhos dobrados e pés apoiados no chão. Encoste levemente as pontas dos dedos ao lado das têmporas ou cruze no peito.',
    movementSteps: [
      'Contraia o abdômen enrolando a parte superior das costas para tirar os ombros do colchonete.',
      'Olhe na diagonal para o teto mantendo espaço de um punho entre o queixo e o peito.',
      'Desça devagar controlando o movimento sem despencar a cabeça no chão.',
    ],
    commonMistakes: [
      'Puxar a cabeça com as mãos causando dor no pescoço.',
      'Tentar subir o tronco inteiro até os joelhos usando impulso.',
    ],
    breathingTip: 'Solte todo o ar enquanto sobe contraindo a barriga e inspire ao descer.',
  },
];

function enrichLegacyExercise<
  T extends {
    slug: string;
    muscleGroup: Exercise['muscleGroup'];
    primaryMuscle: string;
    jointCaution?: JointConcern[];
    movementPattern?: MovementPattern;
  },
>(item: T): Exercise {
  const baseExtra = BASE_METADATA_ENRICHMENT[item.slug];
  const enriched = EXISTING_EXERCISES_ENRICHMENT[item.slug];
  const category =
    enriched?.category ?? inferDefaultCategory(item.muscleGroup, item.primaryMuscle);
  const specificMuscles =
    enriched?.specificMuscles ?? inferDefaultSpecificMuscles(category, item.primaryMuscle);

  return ExerciseSchema.parse({
    ...item,
    jointCaution: item.jointCaution ?? baseExtra?.jointCaution ?? [],
    movementPattern: item.movementPattern ?? baseExtra?.movementPattern ?? 'isolado',
    category,
    specificMuscles,
    functionObjective:
      enriched?.functionObjective ??
      `Fortalecer ${item.primaryMuscle} com controle postural e execução segura.`,
    recommendedSets: enriched?.recommendedSets ?? 3,
    recommendedReps: enriched?.recommendedReps ?? '10-12',
  });
}

// Combina os 20 exercícios base + 40 extras preservados + 30 novos inéditos (90 no total)
export const SEED_EXERCISES: Exercise[] = [
  ...RAW_EXERCISES.map((item) => enrichLegacyExercise(item)),
  ...EXTRA_40_EXERCISES.map((item) => enrichLegacyExercise(item)),
  ...NEW_30_EXERCISES.map((item) => ExerciseSchema.parse(item)),
];

export const SEED_EXERCISES_BY_ID: Record<string, Exercise> = Object.fromEntries(
  SEED_EXERCISES.map((ex) => [ex.id, ex]),
);

export const SEED_EXERCISES_BY_SLUG: Record<string, Exercise> = Object.fromEntries(
  SEED_EXERCISES.map((ex) => [ex.slug, ex]),
);
