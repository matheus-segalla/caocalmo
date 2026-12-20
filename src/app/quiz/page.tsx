import type { Metadata } from 'next';
import { QuizFlow } from '@/features/quiz';

export const metadata: Metadata = {
  title: 'Diagnóstico Gratuito | CãoCalmo',
  description:
    'Responda 10 perguntas rápidas sobre a rotina do seu cão no apartamento e receba o resumo do plano de 7 dias.',
};

export default function QuizPage() {
  return <QuizFlow />;
}
