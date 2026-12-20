'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  DoorOpen,
  Droplets,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { clearQuizState, loadQuizState } from '@/features/quiz/storage';
import type {
  DogAgeStage,
  DogMainIssue,
  DogSize,
} from '@/lib/schemas/dog';

const TOTAL_STEPS = 4;

const SIZE_OPTIONS: ReadonlyArray<{
  value: DogSize;
  label: string;
  hint: string;
}> = [
  { value: 'small', label: 'Pequeno', hint: 'Até 10 kg' },
  { value: 'medium', label: 'Médio', hint: '10 a 25 kg' },
  { value: 'large', label: 'Grande', hint: 'Acima de 25 kg' },
];

const AGE_OPTIONS: ReadonlyArray<{
  value: DogAgeStage;
  label: string;
  hint: string;
}> = [
  { value: 'puppy', label: 'Filhote', hint: 'Até 1 ano' },
  { value: 'adult', label: 'Adulto', hint: '1 a 7 anos' },
  { value: 'senior', label: 'Sênior', hint: 'Mais de 7 anos' },
];

const ISSUE_OPTIONS: ReadonlyArray<{
  value: DogMainIssue;
  label: string;
  hint: string;
  icon: typeof Droplets;
}> = [
  {
    value: 'potty',
    label: 'Xixi fora do tapete',
    hint: 'Erros no tapete, sofá ou cantos do apartamento',
    icon: Droplets,
  },
  {
    value: 'barking',
    label: 'Latidos na porta ou janela',
    hint: 'Alerta excessivo com elevador, corredor ou rua',
    icon: Volume2,
  },
  {
    value: 'separation',
    label: 'Ansiedade ao ficar sozinho',
    hint: 'Choro, destruição ou agitação quando você sai',
    icon: DoorOpen,
  },
];

const HOURS_OPTIONS: ReadonlyArray<{
  value: number;
  label: string;
  hint: string;
}> = [
  { value: 1, label: 'Até 1 hora', hint: 'Quase sempre acompanhado' },
  { value: 3, label: '2 a 4 horas', hint: 'Saídas curtas no dia' },
  { value: 6, label: '5 a 7 horas', hint: 'Meio período sozinho' },
  { value: 9, label: '8 horas ou mais', hint: 'Jornada longa fora de casa' },
];

export function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [prefilledFromQuiz, setPrefilledFromQuiz] = useState(false);

  const [name, setName] = useState('');
  const [size, setSize] = useState<DogSize | null>(null);
  const [ageStage, setAgeStage] = useState<DogAgeStage | null>(null);
  const [mainIssue, setMainIssue] = useState<DogMainIssue | null>(null);
  const [hoursAlone, setHoursAlone] = useState<number | null>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittingPhase, setSubmittingPhase] = useState<
    'idle' | 'saving_dog' | 'generating_plan'
  >('idle');

  useEffect(() => {
    const saved = loadQuizState();
    if (!saved) {
      return;
    }

    const { answers } = saved;
    let foundAny = false;

    if (answers.dogName && answers.dogName.trim().length > 0) {
      setName(answers.dogName.trim());
      foundAny = true;
    }
    if (answers.size) {
      setSize(answers.size);
      foundAny = true;
    }
    if (answers.ageStage) {
      setAgeStage(answers.ageStage);
      foundAny = true;
    }
    if (answers.mainIssue) {
      setMainIssue(answers.mainIssue);
      foundAny = true;
    }
    if (typeof answers.hoursAlone === 'number') {
      setHoursAlone(answers.hoursAlone);
      foundAny = true;
    }

    if (foundAny) {
      setPrefilledFromQuiz(true);
    }
  }, []);

  const displayName = name.trim() || 'seu cão';
  const progressPercent = Math.round((step / TOTAL_STEPS) * 100);
  const isSubmitting = submittingPhase !== 'idle';

  function canAdvanceCurrentStep(): boolean {
    if (step === 1) {
      return name.trim().length > 0 && size !== null;
    }
    if (step === 2) {
      return ageStage !== null;
    }
    if (step === 3) {
      return mainIssue !== null;
    }
    if (step === 4) {
      return hoursAlone !== null;
    }
    return false;
  }

  function handleNext() {
    setErrorMessage(null);
    if (!canAdvanceCurrentStep()) {
      setErrorMessage('Complete esta etapa para continuar.');
      return;
    }
    if (step < TOTAL_STEPS) {
      setStep((current) => current + 1);
    }
  }

  function handleBack() {
    setErrorMessage(null);
    if (step > 1) {
      setStep((current) => current - 1);
    }
  }

  async function handleFinish() {
    setErrorMessage(null);

    if (
      !name.trim() ||
      !size ||
      !ageStage ||
      !mainIssue ||
      hoursAlone === null
    ) {
      setErrorMessage('Revise os dados antes de concluir.');
      return;
    }

    setSubmittingPhase('saving_dog');

    try {
      const dogRes = await fetch('/api/dogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          size,
          ageStage,
          mainIssue,
          hoursAlone,
        }),
      });

      const dogData = (await dogRes.json()) as {
        dog?: { id: string };
        error?: string;
      };

      if (!dogRes.ok || !dogData.dog?.id) {
        setErrorMessage(
          dogData.error ?? 'Não foi possível salvar o perfil do cão.',
        );
        setSubmittingPhase('idle');
        return;
      }

      setSubmittingPhase('generating_plan');

      const planRes = await fetch('/api/plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dogId: dogData.dog.id }),
      });

      if (!planRes.ok) {
        const planErr = (await planRes.json().catch(() => ({}))) as {
          error?: string;
        };
        setErrorMessage(
          planErr.error ??
            'Perfil salvo, mas houve um erro ao montar o plano. Você pode tentar gerar na aba Hoje.',
        );
        clearQuizState();
        router.replace('/app/hoje');
        router.refresh();
        return;
      }

      clearQuizState();
      router.replace('/app/hoje');
      router.refresh();
    } catch {
      setErrorMessage('Erro de conexão. Tente novamente.');
      setSubmittingPhase('idle');
    }
  }

  if (isSubmitting) {
    return (
      <Card className="space-y-4 py-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Sparkles className="h-6 w-6 animate-pulse" aria-hidden={true} />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-text-main">
            {submittingPhase === 'saving_dog'
              ? `Salvando o perfil de ${displayName}...`
              : `Montando o plano de 7 dias de ${displayName}...`}
          </h2>
          <p className="text-sm text-text-muted">
            Organizando 3 tarefas curtas por dia para a rotina do seu
            apartamento.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-text-muted">
          <span>
            Passo {step} de {TOTAL_STEPS}
          </span>
          <span>{progressPercent}%</span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-surface-muted"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {prefilledFromQuiz ? (
        <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary-soft px-3.5 py-2.5 text-xs font-medium text-primary">
          <Check className="h-4 w-4 shrink-0" aria-hidden={true} />
          <span>
            Pré-preenchemos com suas respostas do diagnóstico. É só confirmar.
          </span>
        </div>
      ) : null}

      <Card className="space-y-5">
        {step === 1 ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <Badge variant="primary">Passo 1</Badge>
              <h1 className="text-xl font-bold text-text-main">
                Qual o nome e o porte do seu cão?
              </h1>
              <p className="text-xs text-text-muted">
                Vamos personalizar cada tarefa do plano com o nome dele.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="dog-name"
                className="block text-sm font-semibold text-text-main"
              >
                Nome do cão
              </label>
              <input
                id="dog-name"
                type="text"
                maxLength={60}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex.: Thor, Mel, Paçoca..."
                className="min-h-[46px] w-full rounded-xl border border-border-subtle bg-off-white px-3.5 text-sm text-text-main placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-semibold text-text-main">
                Porte
              </span>
              <div className="grid grid-cols-3 gap-2">
                {SIZE_OPTIONS.map((option) => {
                  const selected = size === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setSize(option.value)}
                      className={[
                        'flex min-h-[56px] flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-colors',
                        selected
                          ? 'border-primary bg-primary-soft text-primary'
                          : 'border-border-subtle bg-off-white text-text-main hover:bg-surface-muted',
                      ].join(' ')}
                    >
                      <span className="text-sm font-semibold">
                        {option.label}
                      </span>
                      <span className="text-[11px] text-text-muted">
                        {option.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <Badge variant="primary">Passo 2</Badge>
              <h1 className="text-xl font-bold text-text-main">
                Qual a fase de vida de {displayName}?
              </h1>
              <p className="text-xs text-text-muted">
                O ritmo de treino muda bastante entre filhotes, adultos e
                sêniores.
              </p>
            </div>

            <div className="space-y-2.5">
              {AGE_OPTIONS.map((option) => {
                const selected = ageStage === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setAgeStage(option.value)}
                    className={[
                      'flex min-h-[56px] w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors',
                      selected
                        ? 'border-primary bg-primary-soft'
                        : 'border-border-subtle bg-off-white hover:bg-surface-muted',
                    ].join(' ')}
                  >
                    <div>
                      <p className="text-sm font-semibold text-text-main">
                        {option.label}
                      </p>
                      <p className="text-xs text-text-muted">{option.hint}</p>
                    </div>
                    {selected ? (
                      <Check className="h-5 w-5 text-primary" aria-hidden={true} />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <Badge variant="primary">Passo 3</Badge>
              <h1 className="text-xl font-bold text-text-main">
                Qual dor mais incomoda hoje com {displayName}?
              </h1>
              <p className="text-xs text-text-muted">
                O plano de 7 dias vai atacar primeiro essa prioridade.
              </p>
            </div>

            <div className="space-y-2.5">
              {ISSUE_OPTIONS.map((option) => {
                const Icon = option.icon;
                const selected = mainIssue === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setMainIssue(option.value)}
                    className={[
                      'flex min-h-[64px] w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors',
                      selected
                        ? 'border-primary bg-primary-soft'
                        : 'border-border-subtle bg-off-white hover:bg-surface-muted',
                    ].join(' ')}
                  >
                    <div
                      className={[
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                        selected
                          ? 'bg-primary text-surface'
                          : 'bg-surface text-primary',
                      ].join(' ')}
                    >
                      <Icon className="h-5 w-5" aria-hidden={true} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-text-main">
                        {option.label}
                      </p>
                      <p className="text-xs text-text-muted">{option.hint}</p>
                    </div>
                    {selected ? (
                      <Check
                        className="h-5 w-5 shrink-0 text-primary"
                        aria-hidden={true}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <Badge variant="primary">Passo 4</Badge>
              <h1 className="text-xl font-bold text-text-main">
                Quantas horas por dia {displayName} fica sozinho?
              </h1>
              <p className="text-xs text-text-muted">
                Ajustamos a duração das tarefas à sua disponibilidade real.
              </p>
            </div>

            <div className="space-y-2.5">
              {HOURS_OPTIONS.map((option) => {
                const selected = hoursAlone === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setHoursAlone(option.value)}
                    className={[
                      'flex min-h-[56px] w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors',
                      selected
                        ? 'border-primary bg-primary-soft'
                        : 'border-border-subtle bg-off-white hover:bg-surface-muted',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-3">
                      <Clock
                        className="h-4 w-4 text-primary"
                        aria-hidden={true}
                      />
                      <div>
                        <p className="text-sm font-semibold text-text-main">
                          {option.label}
                        </p>
                        <p className="text-xs text-text-muted">{option.hint}</p>
                      </div>
                    </div>
                    {selected ? (
                      <Check className="h-5 w-5 text-primary" aria-hidden={true} />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {errorMessage ? (
          <div
            role="alert"
            className="rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
          >
            {errorMessage}
          </div>
        ) : null}

        <div className="flex items-center gap-2 pt-1">
          {step > 1 ? (
            <Button variant="secondary" onClick={handleBack} className="px-3.5">
              <ArrowLeft className="h-4 w-4" aria-hidden={true} />
              Voltar
            </Button>
          ) : null}

          {step < TOTAL_STEPS ? (
            <Button
              fullWidth
              onClick={handleNext}
              disabled={!canAdvanceCurrentStep()}
            >
              Continuar
              <ArrowRight className="h-4 w-4" aria-hidden={true} />
            </Button>
          ) : (
            <Button
              fullWidth
              onClick={handleFinish}
              disabled={!canAdvanceCurrentStep()}
            >
              Gerar plano de 7 dias
              <Sparkles className="h-4 w-4" aria-hidden={true} />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
