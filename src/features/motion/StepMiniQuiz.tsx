'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { MaskedText } from './MaskedText';
import {
  ALONE_TIME_OPTIONS,
  PAIN_OPTIONS,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  type AloneTimeId,
  type PainId,
} from './springs';

interface StepMiniQuizProps {
  dogName: string;
  selectedPain: PainId | null;
  selectedAloneTime: AloneTimeId | null;
  onPetReact: () => void;
  onComplete: (pain: PainId, aloneTime: AloneTimeId) => void;
}

export function StepMiniQuiz({
  dogName,
  selectedPain,
  selectedAloneTime,
  onPetReact,
  onComplete,
}: StepMiniQuizProps) {
  const [questionIndex, setQuestionIndex] = useState<0 | 1>(0);
  const [painChoice, setPainChoice] = useState<PainId | null>(selectedPain);
  const [aloneChoice, setAloneChoice] = useState<AloneTimeId | null>(
    selectedAloneTime,
  );
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleSelectPain(id: PainId) {
    setPainChoice(id);
    onPetReact();
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setQuestionIndex(1);
    }, 460);
  }

  function handleSelectAloneTime(id: AloneTimeId) {
    setAloneChoice(id);
    onPetReact();
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    const finalPain = painChoice ?? 'alone';
    timerRef.current = window.setTimeout(() => {
      onComplete(finalPain, id);
    }, 460);
  }

  const progressScale = questionIndex === 0 ? 0.5 : 1;

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_SMOOTH}
      className="flex flex-col"
    >
      {/* Barra de progresso minimalista em scaleX */}
      <div className="mb-5">
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-text-muted">
          <span>Diagnóstico rápido</span>
          <span className="tabular-nums">{`${questionIndex + 1} de 2`}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
          <motion.div
            className="h-full w-full rounded-full bg-primary will-change-transform"
            style={{ transformOrigin: 'left center' }}
            initial={{ scaleX: 0.2 }}
            animate={{ scaleX: progressScale }}
            transition={SPRING_SMOOTH}
          />
        </div>
      </div>

      {/* Transição lateral fluida entre as 2 perguntas */}
      <div className="relative overflow-hidden px-0.5 py-0.5">
        <AnimatePresence mode="wait" initial={false}>
        {questionIndex === 0 ? (
          <motion.div
            key="quiz-q1"
            layout="position"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={SPRING_SMOOTH}
            className="flex flex-col"
          >
            <MaskedText
              as="h2"
              className="text-[19px] font-bold leading-snug tracking-tight text-text-main"
              wrapperClassName="mb-4"
            >
              {`O que mais incomoda com ${dogName} hoje?`}
            </MaskedText>

            <div className="flex flex-col gap-2.5">
              {PAIN_OPTIONS.map((option, index) => {
                const isSelected = painChoice === option.id;
                return (
                  <motion.button
                    key={option.id}
                    type="button"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...SPRING_SNAPPY, delay: index * 0.075 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelectPain(option.id)}
                    className={`relative flex min-h-[52px] w-full cursor-pointer items-center justify-between overflow-hidden rounded-2xl border px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? 'border-primary text-surface'
                        : 'border-border-subtle bg-off-white/80 text-text-main hover:border-primary/45 hover:bg-primary-soft/45'
                    }`}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="quiz-q1-highlight"
                        className="absolute inset-0 rounded-2xl bg-primary"
                        transition={SPRING_SNAPPY}
                      />
                    ) : null}

                    <span className="relative z-10 min-w-0 pr-3 text-[15px] font-semibold leading-snug">
                      {option.label}
                    </span>
                    <span
                      className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isSelected
                          ? 'bg-surface/20 text-surface'
                          : 'bg-surface text-primary'
                      }`}
                    >
                      {isSelected ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      ) : (
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.3} />
                      )}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="quiz-q2"
            layout="position"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={SPRING_SMOOTH}
            className="flex flex-col"
          >
            <MaskedText
              as="h2"
              className="text-[19px] font-bold leading-snug tracking-tight text-text-main"
              wrapperClassName="mb-4"
            >
              {`Quanto tempo ${dogName} fica sozinho por dia?`}
            </MaskedText>

            <div className="flex flex-col gap-2.5">
              {ALONE_TIME_OPTIONS.map((option, index) => {
                const isSelected = aloneChoice === option.id;
                return (
                  <motion.button
                    key={option.id}
                    type="button"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...SPRING_SNAPPY, delay: index * 0.075 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelectAloneTime(option.id)}
                    className={`relative flex min-h-[52px] w-full cursor-pointer items-center justify-between overflow-hidden rounded-2xl border px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? 'border-primary text-surface'
                        : 'border-border-subtle bg-off-white/80 text-text-main hover:border-primary/45 hover:bg-primary-soft/45'
                    }`}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="quiz-q2-highlight"
                        className="absolute inset-0 rounded-2xl bg-primary"
                        transition={SPRING_SNAPPY}
                      />
                    ) : null}

                    <span className="relative z-10 min-w-0 pr-3 text-[15px] font-semibold leading-snug">
                      {option.label}
                    </span>
                    <span
                      className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isSelected
                          ? 'bg-surface/20 text-surface'
                          : 'bg-surface text-primary'
                      }`}
                    >
                      {isSelected ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      ) : (
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.3} />
                      )}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
