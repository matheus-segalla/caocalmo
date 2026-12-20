export interface CognitiveToyGuide {
  id: string;
  title: string;
  subtitle: string;
  difficulty: 'Fácil' | 'Médio';
  prepMinutes: number;
  materials: readonly string[];
  steps: readonly string[];
  safetyTip: string;
}

export interface SilentRoutineItem {
  id: string;
  phase: 'saida' | 'chegada';
  label: string;
  detail: string;
}

export const COGNITIVE_TOY_GUIDES: readonly CognitiveToyGuide[] = [
  {
    id: 'garrafa-pet',
    title: 'Garrafa PET Dispensadora',
    subtitle: 'Transforma a ração diária em desafio mental de 10 minutos',
    difficulty: 'Fácil',
    prepMinutes: 3,
    materials: [
      '1 garrafa PET limpa e seca (500 ml ou 600 ml)',
      'Tesoura ou estilete (uso exclusivo do tutor)',
      'Porção de ração seca ou petiscos pequenos',
    ],
    steps: [
      'Retire completamente a tampa, o lacre plástico e o rótulo da garrafa.',
      'Faça 2 ou 3 furos nas laterais um pouco maiores que o grão da ração.',
      'Dobre ou lixe levemente as bordas dos furos para não arranhar o focinho.',
      'Coloque parte da ração dentro e deixe o cão rolar a garrafa pelo chão.',
    ],
    safetyTip:
      'Supervisione sempre. Retire a garrafa imediatamente se o cão tentar mastigar ou arrancar pedaços do plástico.',
  },
  {
    id: 'toalha-velha',
    title: 'Toalha Velha Enrolada',
    subtitle: 'Tapete de farejar caseiro para acalmar antes de sair',
    difficulty: 'Fácil',
    prepMinutes: 2,
    materials: [
      '1 toalha de rosto ou banho limpa e sem fios soltos',
      '1 punhado de ração ou petiscos secos',
    ],
    steps: [
      'Estenda a toalha aberta no chão e espalhe os grãos de ração por toda a superfície.',
      'Enrole a toalha como um rocambole, deixando os grãos presos entre as camadas.',
      'Para aumentar a dificuldade, faça um nó frouxo no meio da toalha.',
      'Entregue no chão e deixe o cão usar o focinho e as patas para desenrolar.',
    ],
    safetyTip:
      'Use apenas se o cão não tiver o hábito de rasgar e engolir tecido. Comece sem nó nas primeiras vezes.',
  },
  {
    id: 'rolo-papelao',
    title: 'Rolo de Papelão Surpresa',
    subtitle: 'Caixinha descartável para gastar energia mental rápido',
    difficulty: 'Fácil',
    prepMinutes: 2,
    materials: [
      '1 ou 2 rolos vazios de papel higiênico ou papel toalha',
      'Alguns grãos de ração ou petiscos',
    ],
    steps: [
      'Dobre para dentro uma das pontas do rolo de papelão para fechar o fundo.',
      'Coloque alguns grãos de ração dentro do cilindro.',
      'Dobre a outra ponta fechando o pacotinho (sem fita adesiva nem cola).',
      'Ofereça ao cão em um espaço fácil de recolher os pedaços de papelão depois.',
    ],
    safetyTip:
      'Alguns cães rasgam o papelão para pegar o petisco. Observe para garantir que ele cuspa e não engula o papelão.',
  },
  {
    id: 'busca-olfativa',
    title: 'Busca Olfativa pela Sala',
    subtitle: '10 minutos de farejamento equivalem a um passeio longo',
    difficulty: 'Médio',
    prepMinutes: 3,
    materials: [
      '10 a 15 grãos de ração ou pedacinhos de petisco',
      '1 cômodo seguro da casa (sala ou corredor)',
    ],
    steps: [
      'Peça para o cão aguardar em outro cômodo (ou com outra pessoa) por 1 minuto.',
      'Esconda os grãos em locais fáceis e baixos: cantos do rodapé, pés de cadeira e tapetes.',
      'Libere o cão com uma palavra alegre como "Procura!" e deixe-o farejar sem pressa.',
      'Quando ele dominar, aumente gradualmente a dificuldade escondendo atrás de almofadas seguras.',
    ],
    safetyTip:
      'Nunca esconda petiscos perto de tomadas, fios elétricos, plantas tóxicas ou móveis instáveis.',
  },
] as const;

export const SILENT_ROUTINE_CHECKLIST: readonly SilentRoutineItem[] = [
  {
    id: 'saida-1',
    phase: 'saida',
    label: 'Gastar energia 15–20 min antes',
    detail: 'Passeio curto ou 5 minutos de busca olfativa antes de começar a se arrumar.',
  },
  {
    id: 'saida-2',
    phase: 'saida',
    label: 'Preparar água fresca e tapete limpo',
    detail: 'Garanta acesso livre ao tapete higiênico e pote de água abastecido.',
  },
  {
    id: 'saida-3',
    phase: 'saida',
    label: 'Ligar som ambiente contínuo',
    detail: 'Deixe ruído branco ou música suave em volume baixo para mascarar sons do corredor.',
  },
  {
    id: 'saida-4',
    phase: 'saida',
    label: 'Entregar brinquedo cognitivo 3 min antes',
    detail: 'Ofereça a toalha enrolada ou garrafa PET para associar sua saída a algo positivo.',
  },
  {
    id: 'saida-5',
    phase: 'saida',
    label: 'Sair em silêncio, sem despedida longa',
    detail: 'Pegue chaves e bolsa com naturalidade e feche a porta sem olhar fixo nem falar fino.',
  },
  {
    id: 'chegada-1',
    phase: 'chegada',
    label: 'Entrar em casa com postura neutra',
    detail: 'Abra a porta devagar, sem gritar o nome do cão nem incentivar pulos.',
  },
  {
    id: 'chegada-2',
    phase: 'chegada',
    label: 'Guardar chaves e sapatos primeiro',
    detail: 'Espere 30 a 60 segundos até a euforia inicial baixar.',
  },
  {
    id: 'chegada-3',
    phase: 'chegada',
    label: 'Cumprimentar só com as 4 patas no chão',
    detail: 'Quando o cão se acalmar, abaixe-se calmamente e faça carinho tranquilo.',
  },
  {
    id: 'chegada-4',
    phase: 'chegada',
    label: 'Recolher brinquedos interativos',
    detail: 'Guarde os brinquedos de enriquecimento para manter o alto valor na próxima saída.',
  },
] as const;
