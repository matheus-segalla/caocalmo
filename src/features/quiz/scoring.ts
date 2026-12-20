import type { DogMainIssue } from '@/lib/schemas/dog';
import type {
  EvolutionMilestone,
  QuizAnswers,
  QuizDiagnosis,
  RiskLevel,
} from './types';

const PRIMARY_FOCUS_META: Record<
  DogMainIssue,
  {
    label: string;
    shortTitle: string;
    description: string;
    protocolHighlights: readonly string[];
  }
> = {
  potty: {
    label: 'Xixi no tapete higiênico',
    shortTitle: 'Higiene e previsibilidade',
    description:
      'Reorganização do ponto do tapete, neutralização de cheiro residual e rastreio das faixas de horário com mais erros.',
    protocolHighlights: [
      'Plano guiado de 7 dias focado em acertar o tapete sem broncas',
      'Rastreador de Xixi por faixa do dia para identificar os 2 horários críticos',
      'Clicker virtual para marcar o acerto no segundo exato',
      'Copiloto Pet para dúvidas rápidas de manejo no apartamento',
    ],
  },
  barking: {
    label: 'Latidos na porta, janela ou elevador',
    shortTitle: 'Redução de alerta sonoro',
    description:
      'Dessensibilização gradual a barulhos do corredor e redirecionamento rápido para um ponto calmo antes do latido escalar.',
    protocolHighlights: [
      'Plano de 7 dias com micro-treinos para porta, janela e elevador',
      'Player de Áudios para mascaramento sonoro e dessensibilização',
      'Clicker virtual para recompensar silêncio e relaxamento',
      'Copiloto Pet com atalhos rápidos para momentos de crise de latido',
    ],
  },
  separation: {
    label: 'Ansiedade de separação e solidão',
    shortTitle: 'Saídas graduais sem pânico',
    description:
      'Treino progressivo de separação em segundos e minutos, ajustado automaticamente conforme a reação real do seu cão.',
    protocolHighlights: [
      'Plano de 7 dias para desconstruir os gatilhos de saída (chave, bolsa, porta)',
      'Timer de Saída Gradual com progressão ajustada pela reação do cão',
      'Player de Áudios calmantes para acompanhar o tempo sozinho',
      'Copiloto Pet para ajustar o passo a passo quando houver recaída',
    ],
  },
};

function mapScoreToRisk(score: number): RiskLevel {
  if (score >= 7) {
    return 'alto';
  }
  if (score >= 4) {
    return 'moderado';
  }
  return 'baixo';
}

function buildEvolutionMilestones(
  issue: DogMainIssue,
  dogName: string,
  stressLevel: RiskLevel,
): readonly EvolutionMilestone[] {
  const day1Score = stressLevel === 'alto' ? 24 : stressLevel === 'moderado' ? 32 : 42;
  const day3Score = stressLevel === 'alto' ? 54 : stressLevel === 'moderado' ? 62 : 70;
  const day7Score = stressLevel === 'alto' ? 82 : stressLevel === 'moderado' ? 88 : 92;

  if (issue === 'potty') {
    return [
      {
        day: 'Dia 1',
        score: day1Score,
        title: 'Ambiente e horários mapeados',
        description: `Posicionamento certo do tapete e início do rastreio dos horários de ${dogName}.`,
      },
      {
        day: 'Dia 3',
        score: day3Score,
        title: 'Menos acidentes nos picos',
        description: `Você antecipa os horários críticos e ${dogName} associa o tapete à recompensa.`,
      },
      {
        day: 'Dia 7',
        score: day7Score,
        title: 'Rotina previsível no tapete',
        description: `Padrão consolidado com taxa de acerto crescente e casa mais limpa.`,
      },
    ];
  }

  if (issue === 'barking') {
    return [
      {
        day: 'Dia 1',
        score: day1Score,
        title: 'Gatilhos sonoros reduzidos',
        description: `Ajuste de ambiente e primeiras sessões curtas de foco com ${dogName}.`,
      },
      {
        day: 'Dia 3',
        score: day3Score,
        title: 'Recuperação mais rápida',
        description: `${dogName} demora mais para disparar e responde mais rápido ao redirecionamento.`,
      },
      {
        day: 'Dia 7',
        score: day7Score,
        title: 'Mais silêncio no corredor',
        description: `Menos latidos reativos na porta e convivência mais tranquila com vizinhos.`,
      },
    ];
  }

  return [
    {
      day: 'Dia 1',
      score: day1Score,
      title: 'Gatilhos de saída neutralizados',
      description: `Desvinculamos chave, porta e movimento de saída do alerta de ${dogName}.`,
    },
    {
      day: 'Dia 3',
      score: day3Score,
      title: 'Primeiras saídas curtas calmas',
      description: `O Timer de Saída Gradual ajusta o tempo conforme a reação real de ${dogName}.`,
    },
    {
      day: 'Dia 7',
      score: day7Score,
      title: 'Autonomia com mais segurança',
      description: `${dogName} sustenta períodos sozinho com menos agitação e menos destruição.`,
    },
  ];
}

export function calculateQuizDiagnosis(answers: QuizAnswers): QuizDiagnosis {
  const dogName = answers.dogName.trim() || 'seu cão';

  // 1. Pontuação determinística de nível de estresse ambiental/rotina
  let stressScore = 0;

  if (answers.issueFrequency === 'daily_multiple') stressScore += 4;
  else if (answers.issueFrequency === 'daily_once') stressScore += 2;
  else stressScore += 1;

  if (answers.homeRoutine === 'irregular') stressScore += 2;
  else if (answers.homeRoutine === 'home_office') stressScore += 1;

  if (answers.previousAttempts === 'scolding') stressScore += 2;
  else if (answers.previousAttempts === 'videos') stressScore += 1;

  if (answers.hoursAlone >= 9) stressScore += 2;
  else if (answers.hoursAlone >= 6) stressScore += 1;

  const stressLevel = mapScoreToRisk(stressScore);

  // 2. Pontuação determinística de risco de separação
  let separationScore = 0;

  if (answers.mainIssue === 'separation') separationScore += 4;
  else if (answers.mainIssue === 'barking') separationScore += 2;
  else separationScore += 1;

  if (answers.hoursAlone >= 9) separationScore += 3;
  else if (answers.hoursAlone >= 6) separationScore += 2;
  else if (answers.hoursAlone >= 3) separationScore += 1;

  if (answers.apartmentTrigger === 'leaving_prep') separationScore += 2;
  else if (answers.apartmentTrigger === 'unsupervised') separationScore += 1;

  if (answers.homeRoutine === 'home_office' && answers.hoursAlone <= 1) {
    separationScore += 1; // Hiperapego por falta de micro-separações
  }

  const separationRisk = mapScoreToRisk(separationScore);

  // 3. Janela estimada realista para os primeiros sinais consistentes
  let estimatedDaysRange = '5 a 7 dias';
  if (
    stressLevel === 'alto' ||
    (answers.issueFrequency === 'daily_multiple' &&
      answers.dailyCommitment === '5_10_min')
  ) {
    estimatedDaysRange = '7 a 14 dias';
  } else if (
    stressLevel === 'moderado' ||
    answers.ageStage === 'senior' ||
    answers.homeRoutine === 'irregular'
  ) {
    estimatedDaysRange = '7 a 10 dias';
  }

  const focusMeta = PRIMARY_FOCUS_META[answers.mainIssue];

  // 4. Resumo personalizado sem IA
  const frequencyPhrase =
    answers.issueFrequency === 'daily_multiple'
      ? 'várias vezes ao dia'
      : answers.issueFrequency === 'daily_once'
        ? 'quase todos os dias'
        : 'com recorrência semanal';

  const commitmentPhrase =
    answers.dailyCommitment === '5_10_min'
      ? 'micro-sessões de 5 a 10 minutos'
      : answers.dailyCommitment === '10_15_min'
        ? 'sessões curtas de 10 a 15 minutos'
        : 'sessões estruturadas de 15 minutos';

  const headlineSummary = `${dogName} apresenta nível de estresse ${stressLevel} com foco prioritário em ${focusMeta.label.toLowerCase()}, ocorrendo ${frequencyPhrase}. Com ${commitmentPhrase} por dia, o protocolo de 7 dias foi ajustado para gerar os primeiros avanços consistentes em ${estimatedDaysRange}.`;

  return {
    dogName,
    stressLevel,
    separationRisk,
    estimatedDaysRange,
    primaryFocus: {
      issue: answers.mainIssue,
      label: focusMeta.label,
      shortTitle: focusMeta.shortTitle,
      description: focusMeta.description,
    },
    headlineSummary,
    protocolHighlights: focusMeta.protocolHighlights,
    evolutionMilestones: buildEvolutionMilestones(
      answers.mainIssue,
      dogName,
      stressLevel,
    ),
  };
}
