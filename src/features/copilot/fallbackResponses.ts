import { VET_EMERGENCY_MESSAGE } from '@/lib/rules/vetSafety';
import type { CopilotResponse, CopilotUrgency } from '@/lib/schemas/copilot';

export function buildVetEmergencyResponse(): CopilotResponse {
  return {
    summary: 'Sinal de alerta clínico detectado — procure um veterinário',
    immediateSteps: [
      'Leve seu cão imediatamente a um médico-veterinário ou clínica 24h.',
      'Mantenha o ambiente calmo e observe respiração, mucosa e nível de consciência até chegar.',
      'Se houve ingestão de produto tóxico ou remédio humano, leve a embalagem para mostrar ao veterinário.',
    ],
    avoidDoing: [
      'Não ofereça medicamentos humanos, leite, azeite ou receitas caseiras.',
      'Não force o vômito sem orientação expressa de um veterinário.',
    ],
    vetWarning: VET_EMERGENCY_MESSAGE,
  };
}

export function buildFallbackCopilotResponse(params: {
  dogName: string;
  urgency: CopilotUrgency;
}): CopilotResponse {
  const { dogName, urgency } = params;

  switch (urgency) {
    case 'potty_accident':
      return {
        summary: `Como agir agora após o xixi de ${dogName} fora do tapete`,
        immediateSteps: [
          `Leve ${dogName} calmamente para outro cômodo antes de limpar, sem bronca.`,
          'Absorva o excesso com papel toalha e use limpador enzimático para remover o odor.',
          'Coloque um tapete higiênico limpo no local correto e leve-o até lá após 15–20 minutos.',
          'Premie com petisco e elogio calmo na próxima vez que ele acertar o tapete.',
        ],
        avoidDoing: [
          'Não esfregue o focinho no xixi nem dê bronca atrasada.',
          'Não use água sanitária ou amônia, pois o cheiro atrai o cão de volta ao mesmo ponto.',
        ],
        vetWarning:
          'Procure um veterinário se houver aumento súbito na frequência de xixi, esforço para urinar, choro ou sangue na urina.',
      };

    case 'separation_anxiety':
      return {
        summary: `Preparação rápida para deixar ${dogName} tranquilo por algumas horas`,
        immediateSteps: [
          'Faça um passeio curto ou 5 minutos de farejamento antes de sair para reduzir o excesso de energia.',
          'Deixe um brinquedo recheável ou toalha enrolada com ração em um cômodo seguro e confortável.',
          'Ligue um ruído branco ou música suave em volume baixo para mascarar sons do corredor.',
          'Saia em silêncio, sem despedidas longas, voltando também de forma calma.',
        ],
        avoidDoing: [
          'Não faça despedidas emotivas ou longas olhando nos olhos antes de fechar a porta.',
          'Não puna se encontrar bagunça na volta; isso aumenta a ansiedade na próxima saída.',
        ],
        vetWarning:
          'Se houver salivação intensa, ferimentos ao tentar escapar, tremores persistentes ou vômito ao ficar sozinho, consulte um veterinário comportamentalista.',
      };

    case 'barking_door':
    case 'barking_elevator':
      return {
        summary: `Redirecione o alarme de ${dogName} na porta agora`,
        immediateSteps: [
          'Respire fundo e fale em tom baixo; não grite por cima dos latidos.',
          `Chame ${dogName} para longe da porta usando um petisco próximo ao focinho e leve-o até a caminha.`,
          'Peça um comportamento simples (como "senta" ou "deita") e premie no instante em que ficar 2 segundos em silêncio.',
          'Ligue um som ambiente (ruído branco) perto da porta para reduzir o impacto dos próximos barulhos.',
        ],
        avoidDoing: [
          'Não grite "cala a boca" nem bata objetos — o cão entende como você latindo junto.',
          'Não pegue no colo enquanto ele ainda está latindo freneticamente.',
        ],
        vetWarning:
          'Se os latidos vierem acompanhados de agressividade súbita, desorientação ou sinais de dor ao se mover, agende avaliação veterinária.',
      };

    case 'visitor_arriving':
      return {
        summary: `Recepção calma para a visita chegar sem bagunça com ${dogName}`,
        immediateSteps: [
          'Antes da visita tocar a campainha, coloque a guia ou prepare um petisco de longa duração na caminha.',
          'Combine com a visita para entrar ignorando o cão nos primeiros 2 minutos (sem falar fino ou olhar fixo).',
          `Assim que ${dogName} estiver com as quatro patas no chão e mais calmo, libere o cumprimento tranquilo.`,
          'Premie sempre que ele escolher ficar calmo ao lado da visita.',
        ],
        avoidDoing: [
          'Não deixe a visita fazer festa agitada na porta enquanto o cão pula ou late.',
          'Não force contato se o cão demonstrar medo ou recuar.',
        ],
        vetWarning:
          'Procure orientação veterinária se o cão apresentar tremores intensos, rosnado defensivo ou pânico diante de pessoas.',
      };

    case 'nonstop_barking':
    case 'destructive_chewing':
    case 'other':
    default:
      return {
        summary: `Quebre o ciclo de agitação de ${dogName} com calma`,
        immediateSteps: [
          'Verifique rapidamente necessidades básicas: água fresca, acesso ao tapete e algum gatilho na janela.',
          'Bloqueie o estímulo visual fechando a cortina e ligue um som contínuo suave no ambiente.',
          `Ofereça uma atividade de farejamento ou lambedura (tapete, toalha com ração ou petisco seguro) para acalmar ${dogName}.`,
          'Premie imediatamente os primeiros segundos de silêncio com voz suave.',
        ],
        avoidDoing: [
          'Não dê bronca gritando nem ofereça atenção agitada durante o pico do latido.',
          'Não deixe objetos perigosos ao alcance enquanto ele estiver muito agitado.',
        ],
        vetWarning:
          'Se o latido contínuo for inédito, vier com inquietação extrema, vocalização de dor ou mudança brusca de apetite, procure um veterinário.',
      };
  }
}
