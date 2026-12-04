import { WorkoutSchema, type Workout } from '@/domain/models/workout';

const NOW_ISO = '2026-01-01T00:00:00.000Z';

const RAW_TEMPLATES: Workout[] = [
  {
    id: 'template-adaptacao-full-body',
    name: 'Adaptação Full Body (Iniciante)',
    description:
      'Corpo inteiro em 35–45 minutos. Ideal para as primeiras 4 semanas de academia, focando nos movimentos fundamentais.',
    isTemplate: true,
    targetLevel: 'iniciante',
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
    items: [
      {
        id: 'tpl-fb-1',
        exerciseId: '11111111-1111-4111-8111-000000000001', // Agachamento Livre
        sets: 3,
        reps: '12',
        restSeconds: 60,
        notes: 'Foque em descer devagar e manter os calcanhares no chão.',
      },
      {
        id: 'tpl-fb-2',
        exerciseId: '11111111-1111-4111-8111-000000000008', // Supino Máquina Sentado
        sets: 3,
        reps: '12',
        restSeconds: 60,
        notes: 'Ajuste o banco na linha do meio do peito.',
      },
      {
        id: 'tpl-fb-3',
        exerciseId: '11111111-1111-4111-8111-000000000002', // Puxada Frontal na Polia
        sets: 3,
        reps: '12',
        restSeconds: 60,
        notes: 'Puxe pensando em levar os cotovelos para baixo.',
      },
      {
        id: 'tpl-fb-4',
        exerciseId: '11111111-1111-4111-8111-000000000004', // Desenvolvimento Ombros Halteres
        sets: 3,
        reps: '10-12',
        restSeconds: 60,
        notes: 'Mantenha a lombar firme no encosto.',
      },
      {
        id: 'tpl-fb-5',
        exerciseId: '11111111-1111-4111-8111-000000000018', // Tríceps na Polia com Corda
        sets: 3,
        reps: '12',
        restSeconds: 60,
        notes: 'Cotovelos parados ao lado do tronco.',
      },
      {
        id: 'tpl-fb-6',
        exerciseId: '11111111-1111-4111-8111-000000000005', // Prancha Abdominal
        sets: 3,
        reps: '30s',
        restSeconds: 60,
        notes: 'Respire continuamente sem prender o ar.',
      },
    ],
  },
  {
    id: 'template-iniciante-a-superiores',
    name: 'Treino A — Superiores (Peito, Costas e Braços)',
    description:
      'Divisão A/B para quem treina 3 a 4 vezes na semana. Trabalha peitoral, costas, bíceps e tríceps com segurança.',
    isTemplate: true,
    targetLevel: 'iniciante',
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
    items: [
      {
        id: 'tpl-a-1',
        exerciseId: '11111111-1111-4111-8111-000000000003', // Supino Reto com Halteres
        sets: 3,
        reps: '10-12',
        restSeconds: 90,
        notes: 'Comece com carga confortável para sentir o peitoral.',
      },
      {
        id: 'tpl-a-2',
        exerciseId: '11111111-1111-4111-8111-000000000002', // Puxada Frontal na Polia
        sets: 3,
        reps: '12',
        restSeconds: 60,
        notes: 'Controle a subida da barra devagar.',
      },
      {
        id: 'tpl-a-3',
        exerciseId: '11111111-1111-4111-8111-000000000009', // Remada Baixa na Polia
        sets: 3,
        reps: '12',
        restSeconds: 60,
        notes: 'Aproxime as escápulas no final da puxada.',
      },
      {
        id: 'tpl-a-4',
        exerciseId: '11111111-1111-4111-8111-000000000006', // Flexão de Braços
        sets: 3,
        reps: '8-12',
        restSeconds: 60,
        notes: 'Pode apoiar os joelhos no colchonete se necessário.',
      },
      {
        id: 'tpl-a-5',
        exerciseId: '11111111-1111-4111-8111-000000000019', // Rosca Alternada com Halteres
        sets: 3,
        reps: '12',
        restSeconds: 60,
        notes: 'Sem balançar o tronco.',
      },
      {
        id: 'tpl-a-6',
        exerciseId: '11111111-1111-4111-8111-000000000018', // Tríceps na Polia com Corda
        sets: 3,
        reps: '12',
        restSeconds: 60,
        notes: 'Abra levemente a corda no final.',
      },
    ],
  },
  {
    id: 'template-iniciante-b-inferiores',
    name: 'Treino B — Pernas, Ombros e Abdômen',
    description:
      'Complemento da divisão A/B focando em pernas fortes, ombros estáveis e core protegido.',
    isTemplate: true,
    targetLevel: 'iniciante',
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
    items: [
      {
        id: 'tpl-b-1',
        exerciseId: '11111111-1111-4111-8111-000000000012', // Leg Press 45°
        sets: 3,
        reps: '12',
        restSeconds: 90,
        notes: 'Não trave os joelhos no topo.',
      },
      {
        id: 'tpl-b-2',
        exerciseId: '11111111-1111-4111-8111-000000000014', // Afundo com Halteres
        sets: 3,
        reps: '10 cada perna',
        restSeconds: 90,
        notes: 'Mantenha o calcanhar da frente firme no chão.',
      },
      {
        id: 'tpl-b-3',
        exerciseId: '11111111-1111-4111-8111-000000000013', // Cadeira Extensora
        sets: 3,
        reps: '12-15',
        restSeconds: 60,
        notes: 'Desça devagar controlando o peso.',
      },
      {
        id: 'tpl-b-4',
        exerciseId: '11111111-1111-4111-8111-000000000004', // Desenvolvimento Ombros Halteres
        sets: 3,
        reps: '12',
        restSeconds: 60,
        notes: 'Empurre acima da cabeça sem arquear a lombar.',
      },
      {
        id: 'tpl-b-5',
        exerciseId: '11111111-1111-4111-8111-000000000016', // Elevação Lateral com Halteres
        sets: 3,
        reps: '12-15',
        restSeconds: 60,
        notes: 'Use halteres leves e suba até a linha dos ombros.',
      },
      {
        id: 'tpl-b-6',
        exerciseId: '11111111-1111-4111-8111-000000000020', // Abdominal Supra no Solo
        sets: 3,
        reps: '15',
        restSeconds: 60,
        notes: 'Não puxe o pescoço com as mãos.',
      },
    ],
  },
];

export const TEMPLATE_WORKOUTS: Workout[] = RAW_TEMPLATES.map((w) =>
  WorkoutSchema.parse(w),
);
