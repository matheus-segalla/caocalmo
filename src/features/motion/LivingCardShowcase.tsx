'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
} from 'framer-motion';
import { RotateCcw, Zap } from 'lucide-react';
import { ActOneAttention } from './ActOneAttention';
import { ActThreeTimer } from './ActThreeTimer';
import { ActTwoDiagnostic } from './ActTwoDiagnostic';
import {
  INITIAL_TARGET_SECONDS,
  PAIN_OPTIONS,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  type MotionAct,
  type PainId,
} from './springs';

const ACTS: readonly MotionAct[] = [1, 2, 3];

export function LivingCardShowcase() {
  const searchParams = useSearchParams();
  const isRecordMode = searchParams.get('record') === '1';
  const fastQueryParam = searchParams.get('fast') === '1';

  const [act, setAct] = useState<MotionAct>(1);
  const [cycleKey, setCycleKey] = useState(0);
  const [dogName, setDogName] = useState('Thor');
  const [selectedPainId, setSelectedPainId] = useState<PainId | null>(null);
  const [targetSeconds, setTargetSeconds] = useState(INITIAL_TARGET_SECONDS);
  const [fastMode, setFastMode] = useState(fastQueryParam);

  useEffect(() => {
    setFastMode(fastQueryParam);
  }, [fastQueryParam]);

  const activePain =
    PAIN_OPTIONS.find((item) => item.id === selectedPainId) ?? PAIN_OPTIONS[2];

  function handleSelectPain(painId: PainId) {
    setSelectedPainId(painId);
    setAct(2);
  }

  function handleStartTraining() {
    setAct(3);
  }

  function handleResetShowcase() {
    setAct(1);
    setSelectedPainId(null);
    setTargetSeconds(INITIAL_TARGET_SECONDS);
    setCycleKey((prev) => prev + 1);
  }

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-off-white px-4 py-8"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 22%, var(--token-primary-soft) 0%, var(--token-off-white) 52%, var(--token-surface-muted) 100%)',
        }}
      >
        {/* Moldura mobile suave de estúdio */}
        <LayoutGroup id="caocalmo-living-card">
          <motion.section
            layout
            transition={SPRING_SMOOTH}
            aria-label="Showcase Card Vivo CãoCalmo"
            className="relative w-full max-w-[390px] overflow-hidden rounded-[32px] border border-border-subtle/90 bg-surface p-6"
            style={{
              boxShadow:
                '0 1px 2px color-mix(in srgb, var(--token-text-main) 4%, transparent), 0 12px 28px -8px color-mix(in srgb, var(--token-text-main) 9%, transparent), 0 32px 64px -20px color-mix(in srgb, var(--token-accent) 12%, transparent)',
            }}
          >
            {/* Indicador discreto dos 3 atos no topo do card */}
            <div
              className="mb-6 flex items-center justify-between"
              aria-hidden="true"
            >
              <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-text-muted/75">
                CãoCalmo
              </span>

              <div className="flex items-center gap-1.5">
                {ACTS.map((step) => {
                  const isCurrent = step === act;
                  const isPassed = step < act;
                  return (
                    <span
                      key={step}
                      className="relative h-1.5 w-6 overflow-hidden rounded-full bg-surface-muted"
                    >
                      {isCurrent ? (
                        <motion.span
                          layoutId="living-card-act-pill"
                          className="absolute inset-0 rounded-full bg-primary"
                          transition={SPRING_SNAPPY}
                        />
                      ) : isPassed ? (
                        <span className="absolute inset-0 rounded-full bg-primary/40" />
                      ) : null}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Transição contínua dos 3 atos dentro do mesmo card */}
            <AnimatePresence mode="wait" initial={false}>
              {act === 1 ? (
                <ActOneAttention
                  key={`act-1-${cycleKey}`}
                  dogName={dogName}
                  onDogNameChange={setDogName}
                  selectedPain={selectedPainId}
                  onSelectPain={handleSelectPain}
                />
              ) : act === 2 ? (
                <ActTwoDiagnostic
                  key={`act-2-${cycleKey}`}
                  dogName={dogName}
                  pain={activePain}
                  initialTargetSeconds={targetSeconds}
                  onStartTraining={handleStartTraining}
                />
              ) : (
                <ActThreeTimer
                  key={`act-3-${cycleKey}`}
                  dogName={dogName}
                  targetSeconds={targetSeconds}
                  fastMode={fastMode}
                  onTargetSecondsChange={setTargetSeconds}
                />
              )}
            </AnimatePresence>
          </motion.section>
        </LayoutGroup>

        {/* Controles discretos apenas de estúdio (ocultos em ?record=1) */}
        {!isRecordMode ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING_SMOOTH, delay: 0.2 }}
            className="mt-6 flex items-center gap-2.5"
            aria-label="Controles de estúdio"
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={handleResetShowcase}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-border-subtle bg-surface/85 px-3.5 py-1.5 text-[12px] font-semibold text-text-muted shadow-xs transition-colors hover:border-primary/35 hover:text-text-main"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>Reiniciar</span>
            </motion.button>

            <motion.button
              type="button"
              role="switch"
              aria-checked={fastMode}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={() => setFastMode((prev) => !prev)}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold shadow-xs transition-colors ${
                fastMode
                  ? 'border-primary/35 bg-primary-soft text-primary'
                  : 'border-border-subtle bg-surface/85 text-text-muted hover:border-primary/35 hover:text-text-main'
              }`}
            >
              <Zap className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>Timer 10x</span>
              <span
                className={`ml-0.5 inline-block h-2 w-2 rounded-full transition-colors ${
                  fastMode ? 'bg-primary' : 'bg-border-subtle'
                }`}
              />
            </motion.button>
          </motion.div>
        ) : null}
      </main>
    </MotionConfig>
  );
}
