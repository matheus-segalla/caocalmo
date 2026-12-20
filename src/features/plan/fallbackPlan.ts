import type { DogMainIssue } from '@/lib/schemas/dog';
import { DailyPlanSchema, type DailyPlan, type DailyPlanDay } from '@/lib/schemas/plan';

interface FallbackPlanInput {
  dogId?: string;
  dogName: string;
  mainIssue: DogMainIssue;
}

function buildPottyDays(dogName: string): DailyPlanDay[] {
  return [
    {
      dayNumber: 1,
      focus: 'Mapear o ambiente e posicionar o tapete',
      tasks: [
        {
          id: 'd1-t1',
          title: 'Definir zona fixa do tapete',
          description: `Coloque o tapete de ${dogName} longe da água, da comida e da caminha, em um canto de fácil acesso.`,
          durationMinutes: 5,
        },
        {
          id: 'd1-t2',
          title: 'Limpeza neutra sem cheiro residual',
          description:
            'Limpe locais de erros antigos com limpador enzimático ou detergente neutro para remover o odor que atrai novos erros.',
          durationMinutes: 8,
        },
        {
          id: 'd1-t3',
          title: 'Premiar imediatamente após o acerto',
          description: `Assim que ${dogName} terminar o xixi no tapete, entregue um petisco pequeno em até 3 segundos com elogio calmo.`,
          durationMinutes: 5,
        },
      ],
    },
    {
      dayNumber: 2,
      focus: 'Criar previsibilidade nos horários críticos',
      tasks: [
        {
          id: 'd2-t1',
          title: 'Levar ao tapete ao acordar',
          description: `Logo após ${dogName} levantar de sonecas longas, conduza até o tapete sem pressa e aguarde em silêncio.`,
          durationMinutes: 5,
        },
        {
          id: 'd2-t2',
          title: 'Pausa pós-refeição de 15 minutos',
          description:
            'Observe sinais de farejar em círculos entre 10 e 20 minutos após comer e guie até o tapete antes do erro.',
          durationMinutes: 10,
        },
        {
          id: 'd2-t3',
          title: 'Zero bronca em acidentes',
          description:
            'Se ocorrer erro fora do lugar, apenas limpe em silêncio sem chamar atenção para evitar medo de fazer perto de você.',
          durationMinutes: 3,
        },
      ],
    },
    {
      dayNumber: 3,
      focus: 'Reforçar a associação positiva com o tapete',
      tasks: [
        {
          id: 'd3-t1',
          title: 'Deixar leve cheiro guia no tapete',
          description:
            'Se precisar trocar o tapete, encoste um pedaço de papel com um pingo de urina limpa no centro do tapete novo.',
          durationMinutes: 3,
        },
        {
          id: 'd3-t2',
          title: 'Reduzir acesso a cômodos críticos',
          description: `Mantenha portas de quartos ou tapetes de tecido fechados quando ${dogName} estiver sem supervisão direta.`,
          durationMinutes: 5,
        },
        {
          id: 'd3-t3',
          title: 'Celebrar dois acertos do dia',
          description: `Reforce com petisco de alto valor pelo menos dois acertos de ${dogName} hoje para fixar o hábito.`,
          durationMinutes: 5,
        },
      ],
    },
    {
      dayNumber: 4,
      focus: 'Ajustar rotina de água e brincadeiras',
      tasks: [
        {
          id: 'd4-t1',
          title: 'Guia rápida após brincadeiras',
          description: `Depois de brincar por 5 minutos, leve ${dogName} até o tapete: atividade física acelera a vontade de urinar.`,
          durationMinutes: 5,
        },
        {
          id: 'd4-t2',
          title: 'Checar área seca do tapete',
          description:
            'Cães evitam pisar em tapete encharcado. Troque quando estiver muito úmido para manter a superfície convidativa.',
          durationMinutes: 3,
        },
        {
          id: 'd4-t3',
          title: 'Revisar os 2 horários com mais erros',
          description:
            'Anote mentalmente qual período (manhã, tarde, noite ou madrugada) teve erro para antecipar a condução amanhã.',
          durationMinutes: 4,
        },
      ],
    },
    {
      dayNumber: 5,
      focus: 'Consolidar autonomia até o tapete',
      tasks: [
        {
          id: 'd5-t1',
          title: 'Aguardar iniciativa sem apontar',
          description: `Chegue perto da área do tapete e deixe ${dogName} farejar e escolher subir sozinho antes de premiar.`,
          durationMinutes: 5,
        },
        {
          id: 'd5-t2',
          title: 'Introduzir palavra-chave calma',
          description:
            'Enquanto ele urina no tapete, diga sempre a mesma palavra curta (ex.: "tapete") em tom tranquilo.',
          durationMinutes: 4,
        },
        {
          id: 'd5-t3',
          title: 'Rotina tranquila antes de dormir',
          description: `Faça uma última visita guiada ao tapete 10 minutos antes de apagar as luzes da casa.`,
          durationMinutes: 5,
        },
      ],
    },
    {
      dayNumber: 6,
      focus: 'Ampliar espaço com segurança',
      tasks: [
        {
          id: 'd6-t1',
          title: 'Liberar um cômodo sob supervisão',
          description: `Permita acesso a mais um ambiente logo após ${dogName} ter acabado de acertar no tapete.`,
          durationMinutes: 10,
        },
        {
          id: 'd6-t2',
          title: 'Manter reforço imediato',
          description:
            'Continue recompensando os acertos com elogio e petisco para não perder a motivação na reta final da semana.',
          durationMinutes: 5,
        },
        {
          id: 'd6-t3',
          title: 'Enriquecimento longe do banheiro',
          description:
            'Ofereça um brinquedo recheável ou pano com ração longe do tapete para separar área de lazer e banheiro.',
          durationMinutes: 8,
        },
      ],
    },
    {
      dayNumber: 7,
      focus: 'Consolidar o hábito para as próximas semanas',
      tasks: [
        {
          id: 'd7-t1',
          title: 'Testar rotina completa da manhã',
          description: `Observe se ${dogName} já busca o tapete com menos condução logo ao acordar e reforce o acerto.`,
          durationMinutes: 6,
        },
        {
          id: 'd7-t2',
          title: 'Passar para recompensa alternada',
          description:
            'Elogie sempre e entregue petisco em cerca de metade dos acertos para manter o comportamento estável.',
          durationMinutes: 5,
        },
        {
          id: 'd7-t3',
          title: 'Definir regra fixa da casa',
          description:
            'Alinhe com todos no apartamento a mesma rotina de elogio sem bronca para sustentar a evolução.',
          durationMinutes: 5,
        },
      ],
    },
  ];
}

function buildBarkingDays(dogName: string): DailyPlanDay[] {
  return [
    {
      dayNumber: 1,
      focus: 'Reduzir gatilhos visuais e sonoros',
      tasks: [
        {
          id: 'd1-t1',
          title: 'Bloquear linha de visão da janela',
          description: `Use cortina ou ajuste o espaço para impedir que ${dogName} fique vigiando a rua ou o corredor o dia todo.`,
          durationMinutes: 5,
        },
        {
          id: 'd1-t2',
          title: 'Criar ponto de descanso afastado da porta',
          description:
            'Coloque a caminha ou tapete em um ponto mais silencioso da sala, longe da entrada do apartamento.',
          durationMinutes: 5,
        },
        {
          id: 'd1-t3',
          title: 'Evitar gritar durante o latido',
          description: `Quando ${dogName} latir, respire fundo e evite falar alto: gritar costuma soar como incentivo ao alerta.`,
          durationMinutes: 3,
        },
      ],
    },
    {
      dayNumber: 2,
      focus: 'Associar barulhos do corredor a calma',
      tasks: [
        {
          id: 'd2-t1',
          title: 'Treino de 1 som = 1 petisco',
          description: `Ao ouvir o elevador ou passos no corredor, entregue um petisco para ${dogName} antes de o latido escalar.`,
          durationMinutes: 8,
        },
        {
          id: 'd2-t2',
          title: 'Usar som ambiente suave',
          description:
            'Deixe um ruído branco ou música calma em volume baixo perto da porta nos horários de maior movimento no prédio.',
          durationMinutes: 5,
        },
        {
          id: 'd2-t3',
          title: 'Premiar momentos espontâneos de silêncio',
          description: `Sempre que ${dogName} estiver deitado em silêncio, entregue calmamente um petisco entre as patas.`,
          durationMinutes: 5,
        },
      ],
    },
    {
      dayNumber: 3,
      focus: 'Ensinar o redirecionamento para o tapete',
      tasks: [
        {
          id: 'd3-t1',
          title: 'Marcar o comando "no lugar"',
          description: `Jogue um petisco sobre a caminha de ${dogName} e elogie assim que as quatro patas estiverem nela.`,
          durationMinutes: 6,
        },
        {
          id: 'd3-t2',
          title: 'Praticar 5 repetições sem barulho',
          description:
            'Repita o convite para ir à caminha em momentos tranquilos para que o movimento fique fácil antes de usar sob estímulo.',
          durationMinutes: 6,
        },
        {
          id: 'd3-t3',
          title: 'Gastar energia mental com farejo',
          description:
            'Espalhe parte da ração em uma toalha dobrada para reduzir o estado de alerta acumulado no apartamento.',
          durationMinutes: 8,
        },
      ],
    },
    {
      dayNumber: 4,
      focus: 'Dessensibilizar batidas suaves na porta',
      tasks: [
        {
          id: 'd4-t1',
          title: 'Simular 1 batida leve na mesa',
          description: `Dê uma batida bem suave longe da porta e premie ${dogName} no instante em que olhar para você.`,
          durationMinutes: 6,
        },
        {
          id: 'd4-t2',
          title: 'Interromper o ciclo com calma',
          description:
            'Se houver latido no corredor, chame pelo nome uma única vez e recompense assim que olhar ou caminhar até você.',
          durationMinutes: 5,
        },
        {
          id: 'd4-t3',
          title: 'Pausa de relaxamento à tarde',
          description:
            'Ofereça algo para lamber ou roer seguro no horário em que o prédio costuma ter mais entregas.',
          durationMinutes: 10,
        },
      ],
    },
    {
      dayNumber: 5,
      focus: 'Treinar resposta calma ao interfone',
      tasks: [
        {
          id: 'd5-t1',
          title: 'Preparar potinho de petiscos perto da porta',
          description:
            'Deixe petiscos secos em local alto perto da entrada para reagir rápido quando tocarem o interfone.',
          durationMinutes: 3,
        },
        {
          id: 'd5-t2',
          title: 'Guiar para a caminha ao atender',
          description: `Jogue 3 petiscos na caminha para ${dogName} farejar enquanto você atende o interfone com calma.`,
          durationMinutes: 5,
        },
        {
          id: 'd5-t3',
          title: 'Reforçar o primeiro segundo de silêncio',
          description:
            'Logo após um latido curto, espere 2 segundos de pausa e recompense o silêncio com voz suave.',
          durationMinutes: 5,
        },
      ],
    },
    {
      dayNumber: 6,
      focus: 'Aumentar tolerância a ruídos reais',
      tasks: [
        {
          id: 'd6-t1',
          title: 'Treino próximo à porta com guia',
          description: `Faça 3 minutos de recompensa por calma enquanto ${dogName} ouve sons normais do prédio sem correr à porta.`,
          durationMinutes: 6,
        },
        {
          id: 'd6-t2',
          title: 'Chegada de visitas sem euforia',
          description:
            'Peça a quem entra no apartamento para ignorar nos primeiros 30 segundos até o cão se acalmar.',
          durationMinutes: 5,
        },
        {
          id: 'd6-t3',
          title: 'Repetir sessão de farejo calmante',
          description:
            'Esconda 5 grãos de ração pela sala para encerrar o dia com o sistema nervoso mais relaxado.',
          durationMinutes: 7,
        },
      ],
    },
    {
      dayNumber: 7,
      focus: 'Sustentar a casa mais silenciosa',
      tasks: [
        {
          id: 'd7-t1',
          title: 'Avaliar qual gatilho melhorou mais',
          description: `Observe se ${dogName} já se recupera mais rápido após ruídos no corredor e continue premiando o olhar calmo.`,
          durationMinutes: 5,
        },
        {
          id: 'd7-t2',
          title: 'Praticar "no lugar" em 3 momentos',
          description:
            'Use a caminha como ponto seguro três vezes hoje para consolidar o reflexo automático.',
          durationMinutes: 6,
        },
        {
          id: 'd7-t3',
          title: 'Manter rotina de silêncio premiado',
          description:
            'Reserve 1 minuto por dia para continuar recompensando a calma espontânea no apartamento.',
          durationMinutes: 4,
        },
      ],
    },
  ];
}

function buildSeparationDays(dogName: string): DailyPlanDay[] {
  return [
    {
      dayNumber: 1,
      focus: 'Quebrar o alerta dos sinais de saída',
      tasks: [
        {
          id: 'd1-t1',
          title: 'Pegar as chaves sem sair de casa',
          description: `Pegue chaves ou bolsa, dê alguns passos pela sala e guarde novamente sem falar com ${dogName}. Faça 3 vezes.`,
          durationMinutes: 5,
        },
        {
          id: 'd1-t2',
          title: 'Saídas e chegadas sem despedida longa',
          description:
            'Evite discursos ou colo agitado antes de sair. Quanto mais neutra a saída, menor o pico de ansiedade.',
          durationMinutes: 3,
        },
        {
          id: 'd1-t3',
          title: 'Preparar um canto seguro e confortável',
          description: `Deixe a caminha de ${dogName} com água fresca e uma peça de roupa sua com cheiro familiar.`,
          durationMinutes: 5,
        },
      ],
    },
    {
      dayNumber: 2,
      focus: 'Praticar distância dentro do apartamento',
      tasks: [
        {
          id: 'd2-t1',
          title: 'Micro-separação de 15 segundos',
          description: `Entre em outro cômodo por 15 segundos e volte calmamente antes de ${dogName} chorar ou arranhar a porta.`,
          durationMinutes: 5,
        },
        {
          id: 'd2-t2',
          title: 'Oferecer atividade de lamber no descanso',
          description:
            'Lamber libera sensação de calma. Ofereça um brinquedo recheado seguro enquanto você fica a 2 metros de distância.',
          durationMinutes: 8,
        },
        {
          id: 'd2-t3',
          title: 'Neutralizar o barulho de calçar sapatos',
          description:
            'Calce o tênis, sente-se no sofá por 2 minutos e tire novamente para desfazer o gatilho de saída.',
          durationMinutes: 5,
        },
      ],
    },
    {
      dayNumber: 3,
      focus: 'Primeiras saídas curtas pela porta principal',
      tasks: [
        {
          id: 'd3-t1',
          title: 'Abrir e fechar a porta sem sair',
          description: `Gire a maçaneta, abra uma fresta, feche e caminhe para a sala ignorando qualquer agitação de ${dogName}.`,
          durationMinutes: 5,
        },
        {
          id: 'd3-t2',
          title: 'Saída teste de 30 segundos',
          description:
            'Saia para o corredor por 30 segundos e retorne em silêncio. Só faça carinho quando ele estiver com as 4 patas no chão.',
          durationMinutes: 5,
        },
        {
          id: 'd3-t3',
          title: 'Deixar som ambiente constante',
          description:
            'Ligue um áudio calmo 10 minutos antes do treino para que o som não vire sinal de abandono.',
          durationMinutes: 5,
        },
      ],
    },
    {
      dayNumber: 4,
      focus: 'Aumentar o tempo com conforto',
      tasks: [
        {
          id: 'd4-t1',
          title: 'Gastar energia leve antes do treino',
          description: `Faça 5 minutos de farejo com ração para ajudar ${dogName} a entrar no treino já relaxado.`,
          durationMinutes: 6,
        },
        {
          id: 'd4-t2',
          title: 'Duas saídas curtas de 1 minuto',
          description:
            'Realize duas saídas de 1 minuto com intervalo de 10 minutos entre elas, voltando sempre antes de haver choro.',
          durationMinutes: 8,
        },
        {
          id: 'd4-t3',
          title: 'Chegada tranquila em 30 segundos',
          description:
            'Ao voltar, guarde suas coisas calmamente e só cumprimente quando a respiração dele desacelerar.',
          durationMinutes: 3,
        },
      ],
    },
    {
      dayNumber: 5,
      focus: 'Construir autonomia sem seguir pela casa',
      tasks: [
        {
          id: 'd5-t1',
          title: 'Premiar ficar na caminha enquanto você anda',
          description: `Dê dois passos para longe da caminha e volte entregando um petisco se ${dogName} permanecer deitado.`,
          durationMinutes: 6,
        },
        {
          id: 'd5-t2',
          title: 'Saída gradual de 2 a 3 minutos',
          description:
            'Se o dia 4 foi calmo, avance para 2 a 3 minutos fora da porta. Se houve agitação, repita 1 minuto sem pressa.',
          durationMinutes: 6,
        },
        {
          id: 'd5-t3',
          title: 'Proteger itens mastigáveis da sala',
          description:
            'Deixe fora de alcance chinelos, fios e almofadas soltas para evitar que o hábito de roer se reforce sozinho.',
          durationMinutes: 5,
        },
      ],
    },
    {
      dayNumber: 6,
      focus: 'Estabilizar saídas reais mais tranquilas',
      tasks: [
        {
          id: 'd6-t1',
          title: 'Treino de saída de 5 minutos',
          description: `Deixe um enriquecimento seguro no chão, saia sem despedida e retorne após 5 minutos de forma neutra.`,
          durationMinutes: 8,
        },
        {
          id: 'd6-t2',
          title: 'Repetir um gatilho falso no dia',
          description:
            'Pegue chaves ou casaco em um horário aleatório e continue em casa para manter a dessensibilização ativa.',
          durationMinutes: 3,
        },
        {
          id: 'd6-t3',
          title: 'Descanso supervisionado no canto seguro',
          description: `Incentive ${dogName} a tirar uma soneca no cantinho dele sem ficar colado aos seus pés.`,
          durationMinutes: 10,
        },
      ],
    },
    {
      dayNumber: 7,
      focus: 'Consolidar a rotina de saída gradual',
      tasks: [
        {
          id: 'd7-t1',
          title: 'Sessão de consolidação de 5 a 8 minutos',
          description: `Repita a saída calma respeitando o limite atual de ${dogName}: o objetivo é terminar sempre sem crise.`,
          durationMinutes: 10,
        },
        {
          id: 'd7-t2',
          title: 'Revisar sinais de evolução da semana',
          description:
            'Observe se ele já reage menos quando você pega as chaves ou se deita mais rápido após sua chegada.',
          durationMinutes: 4,
        },
        {
          id: 'd7-t3',
          title: 'Planejar progressão gradual',
          description:
            'Mantenha aumentos pequenos de tempo (cerca de 20% quando ficar calmo) nas próximas semanas.',
          durationMinutes: 4,
        },
      ],
    },
  ];
}

export function buildFallbackPlan({
  dogId,
  dogName,
  mainIssue,
}: FallbackPlanInput): DailyPlan {
  const safeName = dogName.trim() || 'seu cão';

  let days: DailyPlanDay[];
  if (mainIssue === 'potty') {
    days = buildPottyDays(safeName);
  } else if (mainIssue === 'barking') {
    days = buildBarkingDays(safeName);
  } else {
    days = buildSeparationDays(safeName);
  }

  return DailyPlanSchema.parse({
    dogId,
    days,
  });
}
