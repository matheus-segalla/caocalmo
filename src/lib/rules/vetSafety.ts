export type VetEmergencyFlag =
  | 'vomito'
  | 'sangue'
  | 'diarreia_persistente'
  | 'convulsao'
  | 'falta_de_ar'
  | 'febre'
  | 'apatia_extrema'
  | 'dor_aguda'
  | 'ingestao_toxica';

export interface VetSafetyResult {
  isEmergency: boolean;
  matchedFlags: VetEmergencyFlag[];
  emergencyMessage: string | null;
}

interface VetSafetyRule {
  flag: VetEmergencyFlag;
  pattern: RegExp;
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export const VET_EMERGENCY_MESSAGE =
  'Atenção: os sintomas relatados podem indicar uma emergência veterinária. ' +
  'O CãoCalmo não substitui atendimento veterinário. Procure um médico-veterinário ' +
  'ou clínica 24h imediatamente e não ofereça medicamentos humanos ao seu cão.';

const VET_SAFETY_RULES: readonly VetSafetyRule[] = [
  {
    flag: 'vomito',
    pattern: /\bvomit(?:o|os|ando|ou|ar)?\b/,
  },
  {
    flag: 'sangue',
    pattern: /\bsangue\b|\bsangramento\b|\bhemorragi(?:a|as)\b/,
  },
  {
    flag: 'diarreia_persistente',
    pattern:
      /\bdiarreia\b(?:\s+\w+){0,3}\s+(?:persistente|constante|varios\s+dias|dias|intensa|forte|com\s+sangue)|\bdiarreia\s+persistente\b/,
  },
  {
    flag: 'convulsao',
    pattern: /\bconvuls(?:ao|oes|ionando)\b|\bataque\s+epiletico\b|\bepilepsia\b/,
  },
  {
    flag: 'falta_de_ar',
    pattern:
      /\bfalta\s+de\s+ar\b|\bdificuldade\s+para\s+respirar\b|\brespiracao\s+ofegante\s+extrema\b|\bsufocando\b|\bengasg(?:o|ando|ou)\b|\blingua\s+roxa\b/,
  },
  {
    flag: 'febre',
    pattern: /\bfebre\b|\btemperatura\s+alta\b|\bhipe?rtermia\b/,
  },
  {
    flag: 'apatia_extrema',
    pattern:
      /\bapatia\s+extrema\b|\bmuito\s+apatico\b|\bapatico\b|\bprostrad(?:o|a)\b|\bdesmai(?:o|ou|ando)\b|\bnao\s+reage\b|\bsem\s+forca(?:s)?\b/,
  },
  {
    flag: 'dor_aguda',
    pattern:
      /\bdor\s+aguda\b|\bdor\s+intensa\b|\bdor\s+forte\b|\bchorando\s+de\s+dor\b|\bganindo\s+de\s+dor\b|\bgritando\s+de\s+dor\b|\babdomen\s+duro\b/,
  },
  {
    flag: 'ingestao_toxica',
    pattern:
      /\bingeri(?:u|r)\s+(?:(?:um|uma|o|a|os|as|muito|muita|pouco\s+de|pedaco\s+de)\s+){0,2}(?:produto\s+toxico|veneno|remedio|medicamento|produto\s+de\s+limpeza|chocolate|cacau|uvas?(?:[-\s]?passas?)?|cebola|alho|xilitol|xylitol|macadamia|abacate|alcool|cafe)\b|\bcomeu\s+(?:(?:um|uma|o|a|os|as|muito|muita|pouco\s+de|pedaco\s+de)\s+){0,2}(?:veneno|remedio|medicamento|chocolate|cacau|uvas?(?:[-\s]?passas?)?|passas|cebola|alho|xilitol|xylitol|macadamia|abacate|pilha|bateria|sabao|detergente|agua\s+sanitaria|racao\s+envenenada|osso\s+cozido)\b|\btomou\s+(?:(?:um|uma|o|a)\s+)?(?:remedio|medicamento|veneno|produto\s+de\s+limpeza|agua\s+sanitaria|alcool)\b|\bparacetamol\b|\bibuprofeno\b|\bdipirona\b|\bveneno\b|\bchumbinho\b|\bintoxicac(?:ao|oes)\b/,
  },
] as const;

/**
 * Trava veterinária determinística. Deve rodar ANTES de qualquer chamada à LLM.
 */
export function checkVetSafety(text: string): VetSafetyResult {
  const normalized = normalizeText(text);
  const matchedFlags: VetEmergencyFlag[] = [];

  for (const rule of VET_SAFETY_RULES) {
    if (rule.pattern.test(normalized)) {
      matchedFlags.push(rule.flag);
    }
  }

  const isEmergency = matchedFlags.length > 0;
  return {
    isEmergency,
    matchedFlags,
    emergencyMessage: isEmergency ? VET_EMERGENCY_MESSAGE : null,
  };
}
