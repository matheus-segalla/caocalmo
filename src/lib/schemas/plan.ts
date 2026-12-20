import { z } from 'zod';

export const DailyPlanTaskSchema = z.object({
  id: z.string().trim().min(1).max(64),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(280),
  durationMinutes: z.number().int().min(1).max(30),
});

export const DailyPlanDaySchema = z.object({
  dayNumber: z.number().int().min(1).max(7),
  focus: z.string().trim().min(2).max(120),
  tasks: z.array(DailyPlanTaskSchema).min(1).max(5),
});

export const DailyPlanSchema = z.object({
  dogId: z.string().uuid().optional(),
  days: z
    .array(DailyPlanDaySchema)
    .length(7, 'O plano deve conter exatamente 7 dias.')
    .refine(
      (days) => new Set(days.map((d) => d.dayNumber)).size === 7,
      'Os números dos dias devem ser únicos de 1 a 7.',
    ),
});

export type DailyPlanTask = z.infer<typeof DailyPlanTaskSchema>;
export type DailyPlanDay = z.infer<typeof DailyPlanDaySchema>;
export type DailyPlan = z.infer<typeof DailyPlanSchema>;
