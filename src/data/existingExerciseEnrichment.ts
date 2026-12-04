import type {
  ExerciseCategory,
  JointConcern,
  MovementPattern,
  SpecificMuscleId,
} from '@/domain/models/exercise';

export interface ExistingExerciseEnrichment {
  category: ExerciseCategory;
  specificMuscles: SpecificMuscleId[];
  functionObjective: string;
  recommendedSets: number;
  recommendedReps: string;
  jointCaution?: JointConcern[];
  movementPattern?: MovementPattern;
}

export const EXISTING_EXERCISES_ENRICHMENT: Record<string, ExistingExerciseEnrichment> = {
  'agachamento-livre': {
    category: 'LEGS',
    specificMuscles: ['quadriceps', 'gluteos', 'isquiotibiais'],
    functionObjective:
      'Desenvolver força funcional de pernas e glúteos, ensinando o padrão seguro de sentar e levantar com controle articular.',
    recommendedSets: 3,
    recommendedReps: '12-15',
    jointCaution: ['joelhos'],
    movementPattern: 'agachar',
  },
  'puxada-frontal-polia': {
    category: 'PULL',
    specificMuscles: ['latissimo_dorso', 'biceps', 'romboides'],
    functionObjective:
      'Fortalecer a largura das costas (latíssimo do dorso) e melhorar a postura escapular puxando no plano vertical.',
    recommendedSets: 3,
    recommendedReps: '10-12',
    jointCaution: [],
    movementPattern: 'puxar',
  },
  'supino-reto-halteres': {
    category: 'PUSH',
    specificMuscles: ['peitoral', 'triceps', 'deltoides'],
    functionObjective:
      'Construir força e massa no peitoral maior com amplitude livre, corrigindo assimetrias entre o braço direito e esquerdo.',
    recommendedSets: 3,
    recommendedReps: '10-12',
    jointCaution: [],
    movementPattern: 'empurrar',
  },
  'desenvolvimento-ombros-halteres': {
    category: 'PUSH',
    specificMuscles: ['deltoides', 'triceps'],
    functionObjective:
      'Fortalecer deltoides e estabilidade dos ombros ao empurrar cargas acima da cabeça com apoio postural das costas.',
    recommendedSets: 3,
    recommendedReps: '10-12',
    jointCaution: ['ombros'],
    movementPattern: 'empurrar',
  },
  'prancha-abdominal': {
    category: 'CORE',
    specificMuscles: ['transverso_abdominal', 'reto_abdominal', 'eretor_espinha'],
    functionObjective:
      'Treinar resistência isométrica do cinturão abdominal profundo, protegendo a coluna contra arqueamento lombar.',
    recommendedSets: 3,
    recommendedReps: '30-45s',
    jointCaution: [],
    movementPattern: 'core',
  },
  'flexao-de-bracos': {
    category: 'PUSH',
    specificMuscles: ['peitoral', 'triceps', 'deltoides'],
    functionObjective:
      'Desenvolver força integrada de peito, ombros e tríceps usando o peso do corpo com estabilidade ativa do tronco.',
    recommendedSets: 3,
    recommendedReps: '8-12',
    jointCaution: ['ombros'],
    movementPattern: 'empurrar',
  },
  'supino-reto-barra': {
    category: 'PUSH',
    specificMuscles: ['peitoral', 'triceps', 'deltoides'],
    functionObjective:
      'Promover ganho de força global de peitoral, deltoide anterior e tríceps permitindo progressão consistente de cargas.',
    recommendedSets: 3,
    recommendedReps: '8-12',
    jointCaution: ['ombros'],
    movementPattern: 'empurrar',
  },
  'supino-maquina-articulado': {
    category: 'PUSH',
    specificMuscles: ['peitoral', 'triceps', 'deltoides'],
    functionObjective:
      'Isolar o movimento de empurrar peitoral com trajetória guiada, ideal para iniciantes ganharem confiança sem desequilíbrios.',
    recommendedSets: 3,
    recommendedReps: '10-12',
    jointCaution: [],
    movementPattern: 'empurrar',
  },
  'remada-baixa-polia': {
    category: 'PULL',
    specificMuscles: ['latissimo_dorso', 'romboides', 'trapezio', 'biceps'],
    functionObjective:
      'Fortalecer o meio das costas e aproximar as escápulas, combatendo ombros caídos para frente no dia a dia.',
    recommendedSets: 3,
    recommendedReps: '10-12',
    jointCaution: [],
    movementPattern: 'puxar',
  },
  'remada-unilateral-halter': {
    category: 'PULL',
    specificMuscles: ['latissimo_dorso', 'romboides', 'biceps'],
    functionObjective:
      'Trabalhar um lado das costas de cada vez com apoio no banco, gerando máxima contração dorsal sem sobrecarregar a lombar.',
    recommendedSets: 3,
    recommendedReps: '10-12',
    jointCaution: [],
    movementPattern: 'puxar',
  },
  'remada-curvada-barra': {
    category: 'PULL',
    specificMuscles: ['latissimo_dorso', 'romboides', 'trapezio', 'biceps'],
    functionObjective:
      'Desenvolver espessura e força estrutural em toda a musculatura das costas com alta ativação estabilizadora do tronco.',
    recommendedSets: 4,
    recommendedReps: '8-12',
    jointCaution: ['lombar'],
    movementPattern: 'puxar',
  },
  'leg-press-45': {
    category: 'LEGS',
    specificMuscles: ['quadriceps', 'gluteos', 'isquiotibiais'],
    functionObjective:
      'Fortalecer quadríceps e glúteos com segurança na coluna apoiada, permitindo boa amplitude de flexão de joelhos e quadril.',
    recommendedSets: 3,
    recommendedReps: '10-12',
    jointCaution: [],
    movementPattern: 'agachar',
  },
  'cadeira-extensora': {
    category: 'LEGS',
    specificMuscles: ['quadriceps'],
    functionObjective:
      'Isolar a extensão do joelho para fortalecer diretamente os quatro feixes do quadríceps e estabilizar a articulação.',
    recommendedSets: 3,
    recommendedReps: '12-15',
    jointCaution: ['joelhos'],
    movementPattern: 'isolado',
  },
  'afundo-halteres': {
    category: 'LEGS',
    specificMuscles: ['quadriceps', 'gluteos', 'isquiotibiais'],
    functionObjective:
      'Desenvolver força unilateral, equilíbrio e coordenação entre quadríceps e glúteos corrigindo diferenças entre as pernas.',
    recommendedSets: 3,
    recommendedReps: '10 cada perna',
    jointCaution: ['joelhos'],
    movementPattern: 'agachar',
  },
  'agachamento-barra-livre': {
    category: 'LEGS',
    specificMuscles: ['quadriceps', 'gluteos', 'isquiotibiais'],
    functionObjective:
      'Construir força máxima e massa em membros inferiores através de movimento multiarticular completo com barra.',
    recommendedSets: 4,
    recommendedReps: '8-12',
    jointCaution: ['joelhos', 'lombar'],
    movementPattern: 'agachar',
  },
  'elevacao-lateral-halteres': {
    category: 'PUSH',
    specificMuscles: ['deltoides'],
    functionObjective:
      'Isolar a abdução do ombro para fortalecer o deltoide lateral, ampliando a estabilidade e o contorno dos ombros.',
    recommendedSets: 3,
    recommendedReps: '12-15',
    jointCaution: [],
    movementPattern: 'isolado',
  },
  'rosca-direta-barra': {
    category: 'PULL',
    specificMuscles: ['biceps', 'braquial_braquiorradial'],
    functionObjective:
      'Desenvolver força e volume do bíceps braquial por meio da flexão simultânea dos cotovelos com pegada supinada.',
    recommendedSets: 3,
    recommendedReps: '10-12',
    jointCaution: [],
    movementPattern: 'isolado',
  },
  'triceps-polia-corda': {
    category: 'PUSH',
    specificMuscles: ['triceps'],
    functionObjective:
      'Isolar a extensão dos cotovelos com tensão contínua do cabo para fortalecer todas as cabeças do tríceps braquial.',
    recommendedSets: 3,
    recommendedReps: '12-15',
    jointCaution: [],
    movementPattern: 'isolado',
  },
  'rosca-alternada-halteres': {
    category: 'PULL',
    specificMuscles: ['biceps', 'braquial_braquiorradial'],
    functionObjective:
      'Trabalhar flexão de cotovelo e supinação do antebraço de forma alternada, favorecendo foco unilateral no bíceps.',
    recommendedSets: 3,
    recommendedReps: '10-12',
    jointCaution: [],
    movementPattern: 'isolado',
  },
  'abdominal-supra-solo': {
    category: 'CORE',
    specificMuscles: ['reto_abdominal'],
    functionObjective:
      'Ativar diretamente a porção superior do reto abdominal pela flexão controlada da coluna torácica no solo.',
    recommendedSets: 3,
    recommendedReps: '15-20',
    jointCaution: [],
    movementPattern: 'core',
  },
  'supino-inclinado-halteres': {
    category: 'PUSH',
    specificMuscles: ['peitoral', 'deltoides', 'triceps'],
    functionObjective:
      'Direcionar maior estímulo para a porção clavicular (superior) do peitoral mantendo conforto articular nos ombros.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'supino-inclinado-barra': {
    category: 'PUSH',
    specificMuscles: ['peitoral', 'deltoides', 'triceps'],
    functionObjective:
      'Desenvolver força e hipertrofia no peitoral superior e deltoide anterior com barra em banco inclinado.',
    recommendedSets: 4,
    recommendedReps: '8-12',
  },
  'crucifixo-maquina-peck-deck': {
    category: 'PUSH',
    specificMuscles: ['peitoral', 'deltoides'],
    functionObjective:
      'Isolar a adução horizontal dos ombros com tensão constante para máxima ativação do peitoral sem fadiga precoce do tríceps.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'crucifixo-reto-halteres': {
    category: 'PUSH',
    specificMuscles: ['peitoral', 'deltoides'],
    functionObjective:
      'Promover alongamento controlado e contração isolada das fibras do peitoral maior com arco amplo dos braços.',
    recommendedSets: 3,
    recommendedReps: '12',
  },
  'crossover-polia-alta': {
    category: 'PUSH',
    specificMuscles: ['peitoral', 'deltoides'],
    functionObjective:
      'Enfatizar a adução horizontal e descendente dos braços nos cabos, mantendo tensão contínua no peitoral medial e inferior.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'flexao-inclinada-banco': {
    category: 'PUSH',
    specificMuscles: ['peitoral', 'triceps', 'deltoides'],
    functionObjective:
      'Facilitar o aprendizado da flexão de braços reduzindo a carga corporal, fortalecendo peitoral, tríceps e core.',
    recommendedSets: 3,
    recommendedReps: '10-15',
  },
  'puxada-supinada-polia': {
    category: 'PULL',
    specificMuscles: ['latissimo_dorso', 'biceps'],
    functionObjective:
      'Trabalhar o latíssimo do dorso com maior assistência do bíceps em pegada fechada e palmas voltadas para o corpo.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'puxada-triangulo-polia': {
    category: 'PULL',
    specificMuscles: ['latissimo_dorso', 'romboides', 'biceps'],
    functionObjective:
      'Estimular o latíssimo do dorso e o meio das costas em pegada neutra confortável para punhos e ombros.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'remada-maquina-articulada': {
    category: 'PULL',
    specificMuscles: ['latissimo_dorso', 'romboides', 'trapezio', 'biceps'],
    functionObjective:
      'Fortalecer romboides, trapézio médio e dorsais com apoio peitoral que elimina sobrecarga na lombar.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'pulldown-corda-polia': {
    category: 'PULL',
    specificMuscles: ['latissimo_dorso'],
    functionObjective:
      'Isolar a extensão do ombro sem participação do bíceps, conectando a percepção de força diretamente ao latíssimo do dorso.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'remada-australiana-barra': {
    category: 'PULL',
    specificMuscles: ['latissimo_dorso', 'romboides', 'biceps'],
    functionObjective:
      'Construir força horizontal nas costas e retração escapular usando apenas o peso corporal em barra baixa.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'superman-solo': {
    category: 'CORE',
    specificMuscles: ['eretor_espinha', 'multifidos'],
    functionObjective:
      'Fortalecer o eretor da espinha (lombar) e os multífidos, melhorando a sustentação postural da coluna vertebral.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'face-pull-polia': {
    category: 'PULL',
    specificMuscles: ['trapezio', 'romboides'],
    functionObjective:
      'Fortalecer trapézio médio, romboides e rotadores do ombro, equilibrando a postura contra horas sentado.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'mesa-flexora': {
    category: 'LEGS',
    specificMuscles: ['isquiotibiais', 'panturrilhas'],
    functionObjective:
      'Isolar a flexão do joelho em decúbito ventral para fortalecer e proteger os músculos isquiotibiais (posterior de coxa).',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'cadeira-flexora': {
    category: 'LEGS',
    specificMuscles: ['isquiotibiais', 'panturrilhas'],
    functionObjective:
      'Promover alongamento maior e contração eficaz dos isquiotibiais com o quadril flexionado e coluna estabilizada.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'cadeira-abdutora': {
    category: 'LEGS',
    specificMuscles: ['adutores_abdutores', 'gluteos'],
    functionObjective:
      'Fortalecer glúteo médio, mínimo e abdutores para estabilizar o quadril e evitar que os joelhos caiam para dentro.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'cadeira-adutora': {
    category: 'LEGS',
    specificMuscles: ['adutores_abdutores'],
    functionObjective:
      'Fortalecer a musculatura adutora na face interna da coxa, contribuindo para estabilidade pélvica e proteção da virilha.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'elevacao-pelvica-solo': {
    category: 'LEGS',
    specificMuscles: ['gluteos', 'isquiotibiais'],
    functionObjective:
      'Ativar a extensão do quadril com foco em glúteo máximo sem sobrecarga axial na coluna, ótimo para iniciantes.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'elevacao-pelvica-barra': {
    category: 'LEGS',
    specificMuscles: ['gluteos', 'isquiotibiais', 'quadriceps'],
    functionObjective:
      'Maximizar força e hipertrofia do glúteo máximo com carga progressiva no pico de extensão do quadril.',
    recommendedSets: 4,
    recommendedReps: '8-12',
  },
  'stiff-halteres': {
    category: 'LEGS',
    specificMuscles: ['isquiotibiais', 'gluteos'],
    functionObjective:
      'Ensinar a dobradiça de quadril com halteres para alongar e fortalecer intensamente isquiotibiais e glúteos.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'agachamento-goblet-halter': {
    category: 'LEGS',
    specificMuscles: ['quadriceps', 'gluteos'],
    functionObjective:
      'Melhorar profundidade e postura ereta no agachamento usando um halter à frente do peito como contrapeso natural.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'agachamento-bulgaro-halteres': {
    category: 'LEGS',
    specificMuscles: ['quadriceps', 'gluteos', 'isquiotibiais'],
    functionObjective:
      'Gerar alto estímulo unilateral em glúteos e quadríceps, desafiando equilíbrio, força e simetria das pernas.',
    recommendedSets: 3,
    recommendedReps: '8-10 cada perna',
  },
  'panturrilha-em-pe': {
    category: 'LEGS',
    specificMuscles: ['panturrilhas'],
    functionObjective:
      'Fortalecer o gastrocnêmio por meio da flexão plantar completa do tornozelo com joelhos estendidos.',
    recommendedSets: 4,
    recommendedReps: '15-20',
  },
  'desenvolvimento-maquina': {
    category: 'PUSH',
    specificMuscles: ['deltoides', 'triceps'],
    functionObjective:
      'Fortalecer deltoides anterior e lateral com trajeto guiado e encosto firme, facilitando o controle do movimento.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'desenvolvimento-militar-barra': {
    category: 'PUSH',
    specificMuscles: ['deltoides', 'triceps'],
    functionObjective:
      'Desenvolver força e potência vertical nos ombros e tríceps em pé, exigindo estabilização firme de glúteos e abdômen.',
    recommendedSets: 4,
    recommendedReps: '8-10',
  },
  'elevacao-frontal-halteres': {
    category: 'PUSH',
    specificMuscles: ['deltoides', 'peitoral'],
    functionObjective:
      'Isolar a flexão do ombro para fortalecer o deltoide anterior com movimento controlado e sem balanço do tronco.',
    recommendedSets: 3,
    recommendedReps: '12',
  },
  'crucifixo-inverso-halteres': {
    category: 'PUSH',
    specificMuscles: ['deltoides'],
    functionObjective:
      'Fortalecer a porção posterior do deltoide, equilibrando o desenvolvimento dos ombros e melhorando o alinhamento postural.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'crucifixo-inverso-maquina': {
    category: 'PUSH',
    specificMuscles: ['deltoides'],
    functionObjective:
      'Isolar o deltoide posterior com apoio frontal no peito e tensão contínua das placas da máquina.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'encolhimento-ombros-halteres': {
    category: 'PULL',
    specificMuscles: ['trapezio'],
    functionObjective:
      'Fortalecer o trapézio superior mediante elevação vertical controlada das escápulas, sustentando melhor pescoço e ombros.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'rosca-martelo-halteres': {
    category: 'PULL',
    specificMuscles: ['braquial_braquiorradial', 'biceps'],
    functionObjective:
      'Enfatizar braquial e braquiorradial com pegada neutra, aumentando a força da pegada e o volume lateral do braço.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'rosca-concentrada-halter': {
    category: 'PULL',
    specificMuscles: ['biceps', 'braquial_braquiorradial'],
    functionObjective:
      'Isolar ao máximo a flexão do cotovelo apoiando o braço na coxa, eliminando qualquer impulso do tronco.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'rosca-polia-baixa': {
    category: 'PULL',
    specificMuscles: ['biceps', 'braquial_braquiorradial'],
    functionObjective:
      'Manter resistência constante do cabo em todo o arco de flexão do cotovelo, otimizando o recrutamento do bíceps.',
    recommendedSets: 3,
    recommendedReps: '12',
  },
  'triceps-frances-halter': {
    category: 'PUSH',
    specificMuscles: ['triceps'],
    functionObjective:
      'Alongar e fortalecer com intensidade a cabeça longa do tríceps braquial com os braços elevados acima da cabeça.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'triceps-testa-barra': {
    category: 'PUSH',
    specificMuscles: ['triceps'],
    functionObjective:
      'Desenvolver força e massa nas três cabeças do tríceps isolando a extensão do cotovelo em banco reto.',
    recommendedSets: 3,
    recommendedReps: '10-12',
  },
  'mergulho-banco-triceps': {
    category: 'PUSH',
    specificMuscles: ['triceps', 'peitoral', 'deltoides'],
    functionObjective:
      'Fortalecer tríceps e parte anterior de ombros usando o próprio peso corporal apoiado em um banco.',
    recommendedSets: 3,
    recommendedReps: '10-15',
  },
  'prancha-lateral': {
    category: 'CORE',
    specificMuscles: ['obliquos', 'transverso_abdominal'],
    functionObjective:
      'Fortalecer oblíquos internos e externos na estabilização lateral da coluna, prevenindo desvios e dores lombares.',
    recommendedSets: 3,
    recommendedReps: '25-35s cada lado',
  },
  'abdominal-bicicleta': {
    category: 'CORE',
    specificMuscles: ['obliquos', 'reto_abdominal'],
    functionObjective:
      'Combinar flexão e rotação controlada do tronco para ativar simultaneamente reto abdominal e oblíquos.',
    recommendedSets: 3,
    recommendedReps: '16-20',
  },
  'elevacao-pernas-deitado': {
    category: 'CORE',
    specificMuscles: ['reto_abdominal', 'transverso_abdominal'],
    functionObjective:
      'Fortalecer a porção infra do reto abdominal e o controle pélvico mantendo a lombar estabilizada no solo.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
  'dead-bug-core': {
    category: 'CORE',
    specificMuscles: ['transverso_abdominal', 'multifidos', 'eretor_espinha'],
    functionObjective:
      'Treinar coordenação e estabilidade profunda do transverso abdominal e multífidos enquanto braços e pernas se movem.',
    recommendedSets: 3,
    recommendedReps: '10 cada lado',
  },
  'abdominal-cabo-ajoelhado': {
    category: 'CORE',
    specificMuscles: ['reto_abdominal', 'obliquos'],
    functionObjective:
      'Permitir progressão de carga na flexão do tronco na polia alta para fortalecimento e definição do reto abdominal.',
    recommendedSets: 3,
    recommendedReps: '12-15',
  },
};
