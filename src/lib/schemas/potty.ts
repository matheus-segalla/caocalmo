import { z } from 'zod';

export const PottyStatusSchema = z.enum(['hit', 'miss']);
export const PottyPeriodSchema = z.enum([
  'manha',
  'tarde',
  'noite',
  'madrugada',
]);

export const PottyLogInputSchema = z.object({
  dogId: z.string().uuid(),
  status: PottyStatusSchema,
  period: PottyPeriodSchema,
  note: z.string().trim().max(200, 'Máximo de 200 caracteres.').optional(),
  occurredAt: z.string().datetime({ offset: true }).optional(),
});

export type PottyStatusInput = z.infer<typeof PottyStatusSchema>;
export type PottyPeriodInput = z.infer<typeof PottyPeriodSchema>;
export type PottyLogInput = z.infer<typeof PottyLogInputSchema>;
