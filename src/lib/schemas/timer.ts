import { z } from 'zod';

export const ExitTimerReactionSchema = z.enum(['calm', 'restless', 'barked']);

export const ExitTimerInputSchema = z.object({
  dogId: z.string().uuid(),
  targetSeconds: z.number().int().min(10).max(14400),
  actualSeconds: z.number().int().min(0).max(14400),
  reaction: ExitTimerReactionSchema,
});

export type ExitTimerReaction = z.infer<typeof ExitTimerReactionSchema>;
export type ExitTimerInput = z.infer<typeof ExitTimerInputSchema>;
