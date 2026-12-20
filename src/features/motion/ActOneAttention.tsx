'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, PawPrint, Pencil } from 'lucide-react';
import { MaskedText } from './MaskedText';
import {
  PAIN_OPTIONS,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  type PainId,
} from './springs';

interface ActOneAttentionProps {
  dogName: string;
  onDogNameChange: (name: string) => void;
  selectedPain: PainId | null;
  onSelectPain: (pain: PainId) => void;
}

export function ActOneAttention({
  dogName,
  onDogNameChange,
  selectedPain,
  onSelectPain,
}: ActOneAttentionProps) {
  const [showChips, setShowChips] = useState(false);
  const [activePain, setActivePain] = useState<PainId | null>(selectedPain);
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(dogName);
  const inputRef = useRef<HTMLInputElement>(null);
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setDraftName(dogName);
  }, [dogName]);

  useEffect(() => {
    if (isEditingName) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditingName]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  function commitName() {
    const cleaned = draftName.trim();
    onDogNameChange(cleaned.length > 0 ? cleaned.slice(0, 18) : 'Thor');
    setIsEditingName(false);
  }

  function handleChipClick(painId: PainId) {
    setActivePain(painId);
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      onSelectPain(painId);
    }, 260);
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={SPRING_SMOOTH}
      className="flex flex-col items-center text-center"
    >
      {/* Avatar circular minimalista com anel respirando (~2.8s) */}
      <div className="relative mb-5 flex h-20 w-20 items-center justify-center">
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-primary/35 bg-primary-soft/50 will-change-transform"
          animate={{
            scale: [1, 1.28, 1],
            opacity: [0.55, 0, 0.55],
          }}
          transition={{
            duration: 2.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.span
          aria-hidden="true"
          className="absolute inset-1 rounded-full bg-primary-soft/70 will-change-transform"
          animate={{
            scale: [1, 1.12, 1],
            opacity: [0.65, 0.25, 0.65],
          }}
          transition={{
            duration: 2.8,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.2,
          }}
        />
        <motion.div
          layoutId="living-card-avatar"
          className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-primary/15 bg-primary-soft text-primary shadow-sm"
          transition={SPRING_SMOOTH}
        >
          <PawPrint className="h-7 w-7" strokeWidth={2.1} />
        </motion.div>
      </div>

      {/* Etiqueta sutil */}
      <MaskedText
        as="span"
        delay={0.04}
        className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary"
        wrapperClassName="mb-1.5"
      >
        Plano de 7 dias
      </MaskedText>

      {/* Nome do cão editável discretamente */}
      <div className="mb-2 flex min-h-[40px] items-center justify-center">
        {isEditingName ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitName();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary/35 bg-off-white px-3 py-1"
          >
            <input
              ref={inputRef}
              type="text"
              value={draftName}
              maxLength={18}
              onChange={(e) => setDraftName(e.target.value)}
              onBlur={commitName}
              aria-label="Nome do cão"
              className="w-32 bg-transparent text-center text-2xl font-bold tracking-tight text-text-main outline-none"
            />
            <button
              type="submit"
              aria-label="Salvar nome"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-surface"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditingName(true)}
            title="Clique para editar o nome do cão"
            className="group inline-flex items-center gap-1.5 rounded-xl px-2 py-0.5 transition-colors hover:bg-off-white focus-visible:outline-2 focus-visible:outline-primary"
          >
            <MaskedText
              as="h1"
              delay={0.08}
              className="text-[28px] font-bold leading-tight tracking-tight text-text-main"
            >
              {dogName}
            </MaskedText>
            <Pencil
              className="h-3.5 w-3.5 text-text-muted/45 transition-opacity group-hover:text-primary group-hover:opacity-100"
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {/* Pergunta curta */}
      <MaskedText
        as="p"
        delay={0.14}
        className="text-[15px] leading-relaxed text-text-muted"
        wrapperClassName="mb-6 max-w-[260px]"
      >
        Qual dor vamos resolver primeiro?
      </MaskedText>

      {/* Área interativa: Botão "Ver plano" -> 3 Chips em cascata */}
      <div className="w-full">
        <AnimatePresence mode="popLayout" initial={false}>
          {!showChips ? (
            <motion.div
              key="cta-ver-plano"
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -6 }}
              transition={SPRING_SNAPPY}
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={() => setShowChips(true)}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-[15px] font-semibold text-surface shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Ver plano</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="pain-chips-list"
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-2.5"
            >
              {PAIN_OPTIONS.map((option, index) => {
                const isSelected = activePain === option.id;
                return (
                  <motion.button
                    key={option.id}
                    type="button"
                    layout
                    initial={{ opacity: 0, y: 14, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      ...SPRING_SNAPPY,
                      delay: index * 0.04,
                    }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleChipClick(option.id)}
                    className={`relative flex min-h-[52px] w-full cursor-pointer items-center justify-between overflow-hidden rounded-2xl border px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? 'border-primary text-surface'
                        : 'border-border-subtle bg-off-white/75 text-text-main hover:border-primary/40 hover:bg-primary-soft/45'
                    }`}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="pain-chip-highlight"
                        className="absolute inset-0 rounded-2xl bg-primary"
                        transition={SPRING_SNAPPY}
                      />
                    ) : null}

                    <span className="relative z-10 text-[15px] font-semibold">
                      {option.label}
                    </span>
                    <span
                      className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                        isSelected
                          ? 'bg-surface/20 text-surface'
                          : 'bg-surface text-primary'
                      }`}
                    >
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.3} />
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
