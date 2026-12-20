import { z } from 'zod';

export const CopilotUrgencySchema = z.enum([
  'potty_accident',
  'separation_anxiety',
  'barking_door',
  'visitor_arriving',
  'nonstop_barking',
  'barking_elevator',
  'destructive_chewing',
  'other',
]);

export const CopilotInputSchema = z.object({
  dogId: z.string().uuid('dogId inválido.'),
  urgency: CopilotUrgencySchema,
  note: z.string().trim().max(200, 'Máximo de 200 caracteres.').optional(),
});

export const CopilotResponseSchema = z.object({
  summary: z.string().trim().min(1).max(300),
  immediateSteps: z.array(z.string().trim().min(1).max(220)).min(1).max(4),
  avoidDoing: z.array(z.string().trim().min(1).max(220)).min(1).max(3),
  vetWarning: z.string().trim().min(1).max(400).nullable(),
});

export type CopilotUrgency = z.infer<typeof CopilotUrgencySchema>;
export type CopilotInput = z.infer<typeof CopilotInputSchema>;
export type CopilotResponse = z.infer<typeof CopilotResponseSchema>;
