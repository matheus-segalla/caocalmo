import { z } from 'zod';

export const DogSizeSchema = z.enum(['small', 'medium', 'large']);
export const DogAgeStageSchema = z.enum(['puppy', 'adult', 'senior']);
export const DogMainIssueSchema = z.enum(['potty', 'barking', 'separation']);

export const DogProfileSchema = z.object({
  id: z.string().uuid().optional(),
  userId: z.string().uuid().optional(),
  name: z
    .string()
    .trim()
    .min(1, 'Informe o nome do cão.')
    .max(60, 'Nome muito longo (máximo 60 caracteres).'),
  size: DogSizeSchema,
  ageStage: DogAgeStageSchema,
  mainIssue: DogMainIssueSchema,
  hoursAlone: z.number().int().min(0).max(24),
});

export type DogSize = z.infer<typeof DogSizeSchema>;
export type DogAgeStage = z.infer<typeof DogAgeStageSchema>;
export type DogMainIssue = z.infer<typeof DogMainIssueSchema>;
export type DogProfile = z.infer<typeof DogProfileSchema>;
