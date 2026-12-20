import type { QuizAnswers, QuizStep } from './types';

export const QUIZ_STEPS: readonly QuizStep[] = [
  {
    id: 'dogName',
    kind: 'text',
    question: 'Qual é o nome do seu cão?',
    subtitle:
      'Vamos personalizar cada passo do diagnóstico e do plano de 7 dias para a rotina dele.',
    placeholder: 'Ex.: Thor, Luna, Pipoca...',
    helperText: 'Use o nome ou apelido que você chama no dia a dia.',
  },
  {
    id: 'ageStage',
    kind: 'single',
    question: (name) => `Em qual fase da vida ${name} está hoje?`,
    subtitle: () => 'A fase de vida define o ritmo das sessões curtas no apartamento.',
    options: [
      {
        value: 'puppy',
        label: 'Filhote (até 1 ano)',
        hint: 'Ainda aprendendo rotina, limites e controle do xixi.',
      },
      {
        value: 'adult',
        label: 'Adulto (1 a 7 anos)',
        hint: 'Já tem hábitos formados que precisam de redirecionamento.',
      },
      {
        value: 'senior',
        label: 'Sênior (8 anos ou mais)',
        hint: 'Pede adaptações gentis e rotina bem previsível.',
      },
    ],
  },
  {
    id: 'size',
    kind: 'single',
    question: (name) => `Qual é o porte de ${name}?`,
    subtitle: () => 'Ajuda a ajustar o espaço de treino e o gasto de energia dentro de casa.',
    options: [
      {
        value: 'small',
        label: 'Pequeno (até 10 kg)',
        hint: 'Ex.: Shih-tzu, Spitz, Yorkshire, Pinscher, SRD pequeno.',
      },
      {
        value: 'medium',
        label: 'Médio (10 a 25 kg)',
        hint: 'Ex.: Beagle, Cocker, Bulldog Francês, SRD médio.',
      },
      {
        value: 'large',
        label: 'Grande (acima de 25 kg)',
        hint: 'Ex.: Golden, Labrador, Pastor, SRD grande.',
      },
    ],
  },
  {
    id: 'mainIssue',
    kind: 'single',
    question: (name) =>
      `O que mais tira a sua paz com ${name} no apartamento hoje?`,
    subtitle: () => 'Escolha a dor principal para definirmos o foco da primeira semana.',
    options: [
      {
        value: 'potty',
        label: 'Xixi fora do tapete higiênico',
        hint: 'Faz no sofá, tapete da sala, cama ou cantos pela casa.',
      },
      {
        value: 'barking',
        label: 'Latidos na porta, janela ou elevador',
        hint: 'Dispara com barulhos do corredor, campainha ou vizinhos.',
      },
      {
        value: 'separation',
        label: 'Ansiedade de separação ou destruição',
        hint: 'Chora, arranha a porta ou destrói coisas quando fica sozinho.',
      },
    ],
  },
  {
    id: 'edu_apartment_triggers',
    kind: 'edu_card',
    badge: 'Por que isso acontece',
    icon: 'building',
    title: (name) => `Apartamentos amplificam os sinais de alerta de ${name}`,
    body: (name) =>
      `Em espaços menores, sons do corredor, cheiros residuais no piso e a proximidade constante com você mantêm ${name} em estado de vigilância. Sem uma rotina previsível, o comportamento indesejado vira a forma mais rápida de aliviar tensão.`,
    takeaway: () =>
      'A correção não depende de força ou bronca, mas de ajustar ambiente, horários e sinais claros.',
  },
  {
    id: 'issueFrequency',
    kind: 'single',
    question: (name) => `Com que frequência isso acontece com ${name}?`,
    options: [
      {
        value: 'daily_multiple',
        label: 'Várias vezes por dia',
        hint: 'É um desgaste constante na rotina.',
      },
      {
        value: 'daily_once',
        label: 'Quase todos os dias',
        hint: 'Acontece pelo menos uma vez ao dia.',
      },
      {
        value: 'weekly',
        label: 'Algumas vezes por semana',
        hint: 'Oscila conforme o movimento da casa.',
      },
    ],
  },
  {
    id: 'hoursAlone',
    kind: 'single',
    question: (name) =>
      `Quanto tempo ${name} costuma ficar sozinho em um dia comum?`,
    subtitle: () => 'Considere o período sem ninguém no apartamento.',
    options: [
      {
        value: 1,
        label: 'Quase nunca (até 1 hora)',
        hint: 'Sempre há alguém por perto na maior parte do dia.',
      },
      {
        value: 3,
        label: 'De 2 a 4 horas',
        hint: 'Fica sozinho em saídas curtas ou meio período.',
      },
      {
        value: 6,
        label: 'De 5 a 8 horas',
        hint: 'Passa boa parte do expediente comercial sozinho.',
      },
      {
        value: 9,
        label: 'Mais de 8 horas',
        hint: 'Fica sozinho praticamente o dia inteiro.',
      },
    ],
  },
  {
    id: 'homeRoutine',
    kind: 'single',
    question: () => 'Como funciona a rotina da casa de segunda a sexta?',
    options: [
      {
        value: 'home_office',
        label: 'Home office ou alguém sempre em casa',
        hint: 'Muita convivência, mas saídas pontuais geram estresse.',
      },
      {
        value: 'predictable',
        label: 'Horários fixos de saída e volta',
        hint: 'A rotina se repete nos mesmos períodos todos os dias.',
      },
      {
        value: 'irregular',
        label: 'Rotina variável e imprevisível',
        hint: 'Saídas, visitas e horários mudam bastante na semana.',
      },
    ],
  },
  {
    id: 'apartmentTrigger',
    kind: 'single',
    question: (name) => `Qual momento costuma disparar a reação de ${name}?`,
    options: [
      {
        value: 'door_elevator',
        label: 'Barulho na porta, corredor ou elevador',
        hint: 'Qualquer movimentação fora do apartamento chama atenção.',
      },
      {
        value: 'leaving_prep',
        label: 'Quando você se arruma para sair',
        hint: 'Pegar chave, bolsa ou calçar o tênis já gera agitação.',
      },
      {
        value: 'after_meals_sleep',
        label: 'Logo após acordar, comer ou brincar',
        hint: 'Momentos de pico de energia ou necessidade fisiológica.',
      },
      {
        value: 'unsupervised',
        label: 'Quando fica sem supervisão no cômodo',
        hint: 'Basta virar as costas para o comportamento acontecer.',
      },
    ],
  },
  {
    id: 'edu_short_sessions',
    kind: 'edu_card',
    badge: 'O método na prática',
    icon: 'clock',
    title: (name) => `5 a 10 minutos estruturados valem mais que broncas para ${name}`,
    body: (name) =>
      `Broncas depois do ocorrido aumentam a ansiedade e não ensinam o que ${name} deve fazer no lugar. Protocolos curtos, repetidos nos horários certos do dia, constroem calma sem exigir horas livres na sua agenda.`,
    takeaway: (name) =>
      `Faltam só 2 perguntas rápidas para montarmos o resumo de ${name}.`,
  },
  {
    id: 'previousAttempts',
    kind: 'single',
    question: () => 'O que você já tentou fazer até agora?',
    options: [
      {
        value: 'scolding',
        label: 'Dar bronca ou chamar atenção na hora',
        hint: 'Funciona por segundos, mas logo volta a acontecer.',
      },
      {
        value: 'videos',
        label: 'Dicas soltas em vídeos na internet',
        hint: 'Informação demais e pouca clareza do passo a passo.',
      },
      {
        value: 'pads_sprays',
        label: 'Trocar tapete, usar sprays ou petiscos aleatórios',
        hint: 'Ajudou pouco sem mudar a rotina por trás.',
      },
      {
        value: 'nothing_yet',
        label: 'Ainda não segui um protocolo estruturado',
        hint: 'Quero começar do jeito certo e direto ao ponto.',
      },
    ],
  },
  {
    id: 'dailyCommitment',
    kind: 'single',
    question: (name) =>
      `Quanto tempo por dia você consegue separar para treinar com ${name}?`,
    subtitle: () => 'Seja sincero: o melhor plano é o que cabe na sua rotina real.',
    options: [
      {
        value: '5_10_min',
        label: '5 a 10 minutos por dia',
        hint: 'Micro-sessões rápidas encaixadas na rotina.',
      },
      {
        value: '10_15_min',
        label: '10 a 15 minutos por dia',
        hint: 'Ritmo ideal para combinar manejo e treino curto.',
      },
      {
        value: '15_plus_min',
        label: 'Mais de 15 minutos por dia',
        hint: 'Espaço para acelerar a adaptação com calma.',
      },
    ],
  },
] as const;

export const TOTAL_QUIZ_QUESTIONS = QUIZ_STEPS.filter(
  (step) => step.kind !== 'edu_card',
).length;

export function getQuestionNumberAtStep(stepIndex: number): number {
  let count = 0;
  for (let i = 0; i <= stepIndex && i < QUIZ_STEPS.length; i += 1) {
    if (QUIZ_STEPS[i]?.kind !== 'edu_card') {
      count += 1;
    }
  }
  return Math.max(1, count);
}

export function isQuizAnswersComplete(
  answers: Partial<QuizAnswers>,
): answers is QuizAnswers {
  return Boolean(
    answers.dogName &&
      answers.dogName.trim().length > 0 &&
      answers.ageStage &&
      answers.size &&
      answers.mainIssue &&
      answers.issueFrequency &&
      typeof answers.hoursAlone === 'number' &&
      answers.homeRoutine &&
      answers.apartmentTrigger &&
      answers.previousAttempts &&
      answers.dailyCommitment,
  );
}
