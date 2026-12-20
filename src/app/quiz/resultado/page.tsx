import type { Metadata } from 'next';
import { QuizResultView } from '@/features/quiz';

export const metadata: Metadata = {
  title: 'Resultado do Diagnóstico | CãoCalmo',
  description:
    'Veja o diagnóstico personalizado e o protocolo de 7 dias para a rotina do seu cão no apartamento.',
};

export default function QuizResultPage() {
  return <QuizResultView />;
}
