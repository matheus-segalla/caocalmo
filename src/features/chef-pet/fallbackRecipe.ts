import type { ChefPetRecipeResponse } from '@/lib/schemas/chefPet';

export function buildFallbackCalmingRecipe(
  dogName?: string,
): ChefPetRecipeResponse {
  const target = dogName?.trim() ? dogName.trim() : 'seu cão';

  return {
    title: 'Bolinhas Calmantes de Banana e Aveia',
    prepTimeMinutes: 10,
    ingredients: [
      '1 banana nanica bem madura amassada',
      '3 colheres de sopa de aveia em flocos finos',
      '1 colher de sopa de purê de abóbora cozida sem tempero (opcional)',
    ],
    steps: [
      'Amasse a banana madura com um garfo até formar um creme liso.',
      'Misture a aveia (e a abóbora, se tiver) até obter uma massa macia que não grude nas mãos.',
      'Modele pequenas bolinhas adequadas ao porte do cão e leve à geladeira por 20 minutos (ou asse por 10 min a 180 °C).',
      `Ofereça 1 ou 2 unidades para ${target} durante um momento tranquilo ou dentro de um brinquedo de farejar.`,
    ],
    servingTip:
      'Sirva em pequenas porções como recompensa de treino ou enriquecimento, respeitando o teto de 10% das calorias diárias.',
    storageTip:
      'Conserve em pote fechado na geladeira por até 3 dias ou congele por até 15 dias.',
    vetDisclaimer:
      'Receita caseira simples para enriquecimento. Não substitui a alimentação completa e deve ser validada com um médico-veterinário, especialmente para cães com alergias ou restrições.',
  };
}
