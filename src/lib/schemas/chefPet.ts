import { z } from 'zod';

export const ChefPetRecipeInputSchema = z.object({
  ingredients: z
    .string()
    .trim()
    .min(2, 'Informe pelo menos um ingrediente.')
    .max(200, 'Máximo de 200 caracteres.'),
  dogName: z.string().trim().max(60).optional(),
});

export const ChefPetRecipeResponseSchema = z.object({
  title: z.string().trim().min(2).max(120),
  prepTimeMinutes: z.number().int().min(1).max(60),
  ingredients: z.array(z.string().trim().min(2).max(140)).min(1).max(8),
  steps: z.array(z.string().trim().min(2).max(240)).min(1).max(5),
  servingTip: z.string().trim().min(2).max(260),
  storageTip: z.string().trim().min(2).max(200),
  vetDisclaimer: z.string().trim().min(2).max(300),
});

export type ChefPetRecipeInput = z.infer<typeof ChefPetRecipeInputSchema>;
export type ChefPetRecipeResponse = z.infer<typeof ChefPetRecipeResponseSchema>;
