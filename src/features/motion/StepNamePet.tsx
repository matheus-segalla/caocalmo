'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { DogAvatar } from './DogAvatar';
import { MaskedText } from './MaskedText';
import {
  QUICK_NAME_CHIPS,
  SPRING_HERO,
  SPRING_SMOOTH,
  type DogMood,
  type DogVariant,
} from './springs';

interface StepNamePetProps {
  variant: DogVariant;
  dogName: string;
  onDogNameChange: (name: string) => void;
  onContinue: () => void;
  onBack: () => void;
}

export function StepNamePet({
  variant,
  dogName,
  onDogNameChange,
  onContinue,
  onBack,
}: StepNamePetProps) {
  const [mood, setMood] = useState<DogMood>('excited');
  const moodTimerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const cleanedName = dogName.trim();
  const hasFullGreeting = cleanedName.length >= 2;
  const canContinue = cleanedName.length >= 1;

  // Acomodação inicial: após o voo hero, acalma de excited para idle
  useEffect(() => {
    const settleId = window.setTimeout(() => {
      setMood((prev) => (prev === 'excited' ? 'idle' : prev));
    }, 1200);

    return () => {
      window.clearTimeout(settleId);
      if (moodTimerRef.current !== null) {
        window.clearTimeout(moodTimerRef.current);
      }
    };
  }, []);

  function scheduleExcitedThenIdle(typingDelayMs: number) {
    if (moodTimerRef.current !== null) {
      window.clearTimeout(moodTimerRef.current);
    }
    moodTimerRef.current = window.setTimeout(() => {
      setMood('excited');
      moodTimerRef.current = window.setTimeout(() => {
        setMood('idle');
      }, 1100);
    }, typingDelayMs);
  }

  function handleInputChange(value: string) {
    const next = value.slice(0, 18);
    onDogNameChange(next);

    if (next.trim().length > 0) {
      setMood('typing');
      scheduleExcitedThenIdle(950);
    } else {
      if (moodTimerRef.current !== null) {
        window.clearTimeout(moodTimerRef.current);
      }
      setMood('idle');
    }
  }

  function handleSelectChip(chipName: string) {
    onDogNameChange(chipName);
    if (moodTimerRef.current !== null) {
      window.clearTimeout(moodTimerRef.current);
    }
    setMood('excited');
    moodTimerRef.current = window.setTimeout(() => {
      setMood('idle');
    }, 1250);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canContinue) return;
    onDogNameChange(cleanedName);
    onContinue();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col items-center text-center"
    >
      {/* Palco central superior para o voo Hero do DogAvatar */}
      <div className="relative mt-1 mb-3 flex h-[152px] w-[152px] sm:h-[162px] sm:w-[162px] items-center justify-center overflow-visible">
        {/* Anel respirando suave atrás do pet ao pousar */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-full border-2 border-primary/25 bg-primary-soft/60 will-change-transform"
          initial={{ scale: 0.72, opacity: 0 }}
          animate={{
            scale: [1, 1.12, 1],
            opacity: [0.55, 0.22, 0.55],
          }}
          transition={{
            delay: 0.22,
            duration: 4.4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-full bg-primary-soft/85 will-change-transform"
          initial={{ scale: 0.78, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.85 }}
          transition={{ ...SPRING_SMOOTH, delay: 0.14 }}
        />

        {/* Leve squash & stretch de acomodação ao pousar */}
        <motion.div
          className="relative z-10 overflow-visible"
          initial={{ scaleX: 1, scaleY: 1 }}
          animate={{
            scaleX: [1, 1.04, 0.99, 1],
            scaleY: [1, 0.96, 1.01, 1],
          }}
          transition={{
            delay: 0.26,
            duration: 0.65,
            ease: 'easeOut',
          }}
        >
          <DogAvatar
            variant={variant}
            mood={mood}
            size={142}
            layoutId={`pet-avatar-${variant}`}
            layoutTransition={SPRING_HERO}
            ariaLabel={`Cão selecionado: ${variant}`}
          />
        </motion.div>
      </div>

      {/* Título reativo com MaskedText */}
      <motion.div
        layout="position"
        className="mb-4 flex min-h-[38px] w-full items-center justify-center"
      >
        <AnimatePresence mode="wait" initial={false}>
          {hasFullGreeting ? (
            <MaskedText
              key="greeting-named"
              as="h1"
              className="max-w-full break-words px-1 text-[23px] font-bold leading-tight tracking-tight text-text-main"
            >
              {`Adorei, ${cleanedName}!`}
            </MaskedText>
          ) : (
            <MaskedText
              key="greeting-ask"
              as="h1"
              className="max-w-full break-words px-1 text-[23px] font-bold leading-tight tracking-tight text-text-main"
            >
              Qual é o nome dele?
            </MaskedText>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Input limpo e centralizado */}
      <motion.div
        layout="position"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...SPRING_SMOOTH, delay: 0.1 }}
        className="mb-3 w-full"
      >
        <input
          ref={inputRef}
          type="text"
          value={dogName}
          maxLength={18}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder="Digite o nome do seu cão"
          aria-label="Nome do seu cão"
          className="min-h-[48px] w-full rounded-2xl border border-border-subtle bg-off-white/90 px-4 py-2.5 text-center text-[16px] font-semibold text-text-main placeholder:font-normal placeholder:text-text-muted/65 transition-colors focus:border-primary focus:bg-surface focus:outline-none"
        />
      </motion.div>

      {/* 4 chips rápidos de 1 toque */}
      <motion.div
        layout="position"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...SPRING_SMOOTH, delay: 0.16 }}
        className="mb-5 flex w-full flex-wrap items-center justify-center gap-2"
        aria-label="Sugestões rápidas de nome"
      >
        {QUICK_NAME_CHIPS.map((chip) => {
          const isSelected = cleanedName.toLowerCase() === chip.toLowerCase();
          return (
            <motion.button
              key={chip}
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SMOOTH}
              onClick={() => handleSelectChip(chip)}
              className={`min-h-[36px] cursor-pointer rounded-full border px-3.5 py-1 text-[13px] font-semibold transition-colors ${
                isSelected
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border-subtle bg-surface text-text-muted hover:border-primary/40 hover:text-text-main'
              }`}
            >
              {chip}
            </motion.button>
          );
        })}
      </motion.div>

      {/* CTA principal + Voltar discreto */}
      <motion.div
        layout="position"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...SPRING_SMOOTH, delay: 0.2 }}
        className="flex w-full flex-col gap-2"
      >
        <motion.button
          type="submit"
          disabled={!canContinue}
          whileTap={canContinue ? { scale: 0.97 } : undefined}
          transition={SPRING_SMOOTH}
          className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-[15px] font-semibold text-surface shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Começar quiz</span>
          <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          transition={SPRING_SMOOTH}
          onClick={onBack}
          className="mx-auto inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1 rounded-full px-3 py-1 text-[12px] font-semibold text-text-muted transition-colors hover:text-text-main"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.1} />
          <span>Voltar</span>
        </motion.button>
      </motion.div>
    </form>
  );
}
