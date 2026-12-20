'use client';

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import { RotateCcw, Zap } from 'lucide-react';
import type { ExitReaction } from '@/lib/rules/exitTimer';
import { ActThreeTimer } from './ActThreeTimer';
import { ActTwoDiagnostic } from './ActTwoDiagnostic';
import { BrandMark } from './BrandMark';
import { DogAvatar } from './DogAvatar';
import { OdometerNumber } from './OdometerNumber';
import { SplashIntro } from './SplashIntro';
import { StepMiniQuiz } from './StepMiniQuiz';
import { StepNamePet } from './StepNamePet';
import { StepSelectPet } from './StepSelectPet';
import {
  INITIAL_TARGET_SECONDS,
  MOTION_STEPS,
  PAIN_OPTIONS,
  SPRING_HERO,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  type AloneTimeId,
  type DogMood,
  type DogVariant,
  type MotionStep,
  type PainId,
} from './springs';

const BURST_PARTICLES = [
  { id: 'p1', angle: -135, dist: 38, size: 9, kind: 'star' as const },
  { id: 'p2', angle: -75, dist: 42, size: 7, kind: 'dot' as const },
  { id: 'p3', angle: -25, dist: 40, size: 9, kind: 'star' as const },
  { id: 'p4', angle: 30, dist: 38, size: 6.5, kind: 'dot' as const },
  { id: 'p5', angle: 140, dist: 37, size: 8, kind: 'star' as const },
  { id: 'p6', angle: -165, dist: 35, size: 6, kind: 'dot' as const },
] as const;

function PetCelebrationBurst({ burstKey }: { burstKey: number }) {
  return (
    <AnimatePresence>
      {burstKey > 0 ? (
        <motion.svg
          key={`burst-${burstKey}`}
          viewBox="-52 -52 104 104"
          className="pointer-events-none absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)] overflow-visible"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {BURST_PARTICLES.map((p, index) => {
            const rad = (p.angle * Math.PI) / 180;
            const tx = Math.cos(rad) * p.dist;
            const ty = Math.sin(rad) * p.dist;
            const color =
              index % 2 === 0 ? 'var(--token-primary)' : 'var(--token-warning)';

            return (
              <motion.g
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                animate={{
                  x: [0, tx * 0.85, tx],
                  y: [0, ty * 0.85, ty],
                  scale: [0.2, 1.15, 0],
                  opacity: [0, 1, 0],
                  rotate: [0, index % 2 === 0 ? 45 : -45],
                }}
                transition={{
                  duration: 1.15,
                  delay: index * 0.045,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {p.kind === 'star' ? (
                  <path
                    d={`M 0 ${-p.size * 0.65} L ${p.size * 0.18} ${-p.size * 0.18} L ${p.size * 0.65} 0 L ${p.size * 0.18} ${p.size * 0.18} L 0 ${p.size * 0.65} L ${-p.size * 0.18} ${p.size * 0.18} L ${-p.size * 0.65} 0 L ${-p.size * 0.18} ${-p.size * 0.18} Z`}
                    fill={color}
                  />
                ) : (
                  <circle cx="0" cy="0" r={p.size * 0.38} fill={color} />
                )}
              </motion.g>
            );
          })}
        </motion.svg>
      ) : null}
    </AnimatePresence>
  );
}

function DeviceFrame({
  enabled,
  isSplash,
  children,
}: {
  enabled: boolean;
  isSplash: boolean;
  children: ReactNode;
}) {
  if (!enabled) {
    return (
      <motion.section
        layout
        transition={SPRING_SMOOTH}
        aria-label="Showcase Card Vivo CãoCalmo"
        className={`relative w-full max-w-[390px] overflow-hidden rounded-[32px] border border-border-subtle/90 bg-surface ${
          isSplash
            ? 'h-[min(560px,calc(100dvh-124px))] min-h-[500px] p-0'
            : 'p-5 sm:p-6'
        }`}
        style={{
          boxShadow:
            '0 1px 2px color-mix(in srgb, var(--token-text-main) 4%, transparent), 0 12px 28px -8px color-mix(in srgb, var(--token-text-main) 9%, transparent), 0 32px 64px -20px color-mix(in srgb, var(--token-accent) 12%, transparent)',
        }}
      >
        {children}
      </motion.section>
    );
  }

  return (
    <div
      className="relative w-full max-w-[404px] rounded-[48px] border-[6px] border-text-main/90 bg-text-main p-2"
      style={{
        boxShadow:
          '0 16px 40px -12px color-mix(in srgb, var(--token-text-main) 26%, transparent), 0 36px 72px -24px color-mix(in srgb, var(--token-accent) 22%, transparent)',
      }}
    >
      {/* Dynamic Island / Speaker pill */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-4 z-30 h-[22px] w-[96px] -translate-x-1/2 rounded-full bg-text-main"
      />

      {/* Tela interna com overflow-hidden rigoroso */}
      <section
        aria-label="Showcase Card Vivo CãoCalmo"
        className={`relative flex h-[min(640px,calc(100dvh-116px))] min-h-[520px] w-full flex-col overflow-hidden rounded-[38px] bg-surface ${
          isSplash ? 'p-0' : 'px-5 pt-11 pb-7'
        }`}
      >
        {isSplash ? (
          <div className="relative h-full w-full overflow-hidden">
            {children}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto overflow-x-hidden px-1 py-1">
            <div className="flex min-h-full w-full flex-col justify-center">
              {children}
            </div>
          </div>
        )}

        {/* Home indicator */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-2 left-1/2 z-30 h-1 w-28 -translate-x-1/2 rounded-full ${
            isSplash ? 'bg-surface/45' : 'bg-text-main/20'
          }`}
        />
      </section>
    </div>
  );
}

function TouchCursorOverlay() {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const smoothX = useSpring(cursorX, { stiffness: 220, damping: 28, mass: 0.8 });
  const smoothY = useSpring(cursorY, { stiffness: 220, damping: 28, mass: 0.8 });
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    function handlePointerMove(e: PointerEvent) {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setVisible(true);
    }

    function handlePointerDown(e: PointerEvent) {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setVisible(true);
      setPressed(true);
    }

    function handlePointerUp() {
      setPressed(false);
    }

    function handlePointerLeave() {
      setVisible(false);
      setPressed(false);
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [cursorX, cursorY]);

  if (!visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: smoothX,
        y: smoothY,
      }}
      animate={{
        scale: pressed ? 0.82 : 1,
        opacity: pressed ? 0.92 : 0.72,
      }}
      transition={SPRING_SMOOTH}
      className="pointer-events-none fixed left-0 top-0 z-50 -ml-5 -mt-5 h-10 w-10 rounded-full border-2 border-primary bg-primary/20 shadow-sm backdrop-blur-[1px]"
    />
  );
}

export function LivingCardShowcase() {
  const searchParams = useSearchParams();
  const isRecordMode = searchParams.get('record') === '1';
  const fastQueryParam = searchParams.get('fast') === '1';
  const isFrameMode = searchParams.get('frame') === '1';
  const isTouchMode = searchParams.get('touch') === '1';
  const skipSplashParam = searchParams.get('splash') === '0';

  const [showSplash, setShowSplash] = useState(!skipSplashParam);
  const [step, setStep] = useState<MotionStep>('select');
  const [cycleKey, setCycleKey] = useState(0);
  const [selectedVariant, setSelectedVariant] =
    useState<DogVariant>('caramelo');
  const [dogName, setDogName] = useState('');
  const [selectedPainId, setSelectedPainId] = useState<PainId | null>(null);
  const [selectedAloneTime, setSelectedAloneTime] =
    useState<AloneTimeId | null>(null);
  const [targetSeconds, setTargetSeconds] = useState(INITIAL_TARGET_SECONDS);
  const [fastMode, setFastMode] = useState(fastQueryParam);

  // Mood e micro-celebrações do DogAvatar no cabeçalho das etapas quiz / chart / timer
  const [headerMood, setHeaderMood] = useState<DogMood>('idle');
  const [burstKey, setBurstKey] = useState(0);
  const reactTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setFastMode(fastQueryParam);
  }, [fastQueryParam]);

  useEffect(() => {
    if (skipSplashParam) {
      setShowSplash(false);
    }
  }, [skipSplashParam]);

  useEffect(() => {
    return () => {
      if (reactTimerRef.current !== null) {
        window.clearTimeout(reactTimerRef.current);
      }
    };
  }, []);

  const displayName = dogName.trim().length > 0 ? dogName.trim() : 'Thor';
  const activePain =
    PAIN_OPTIONS.find((item) => item.id === selectedPainId) ?? PAIN_OPTIONS[2];

  const currentStepIndex = MOTION_STEPS.indexOf(step);
  const showPetHeader =
    !showSplash && (step === 'quiz' || step === 'chart' || step === 'timer');

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
    setStep('select');
  }, []);

  function triggerQuickPetReaction(withBurst = false) {
    if (reactTimerRef.current !== null) {
      window.clearTimeout(reactTimerRef.current);
    }
    setHeaderMood('excited');
    if (withBurst) {
      setBurstKey((prev) => prev + 1);
    }
    reactTimerRef.current = window.setTimeout(() => {
      setHeaderMood('idle');
    }, 900);
  }

  function handleSelectVariant(variant: DogVariant) {
    setSelectedVariant(variant);
    setStep('name');
  }

  function handleBackToSelect() {
    setStep('select');
  }

  function handleContinueToQuiz() {
    setHeaderMood('idle');
    setStep('quiz');
  }

  function handleCompleteQuiz(pain: PainId, aloneTime: AloneTimeId) {
    setSelectedPainId(pain);
    setSelectedAloneTime(aloneTime);
    setStep('chart');
  }

  function handleStartTraining() {
    setHeaderMood('idle');
    setStep('timer');
  }

  function handleTimerReaction(reaction: ExitReaction | null) {
    if (reactTimerRef.current !== null) {
      window.clearTimeout(reactTimerRef.current);
      reactTimerRef.current = null;
    }

    if (reaction === 'calm') {
      setHeaderMood('excited');
      setBurstKey((prev) => prev + 1);
    } else if (reaction === 'restless') {
      setHeaderMood('calm');
    } else if (reaction === 'barked') {
      setHeaderMood('encourage');
    } else {
      setHeaderMood('idle');
    }
  }

  function handleResetShowcase() {
    if (reactTimerRef.current !== null) {
      window.clearTimeout(reactTimerRef.current);
      reactTimerRef.current = null;
    }
    setShowSplash(!skipSplashParam);
    setStep('select');
    setDogName('');
    setSelectedPainId(null);
    setSelectedAloneTime(null);
    setTargetSeconds(INITIAL_TARGET_SECONDS);
    setHeaderMood('idle');
    setBurstKey(0);
    setCycleKey((prev) => prev + 1);
  }

  const headerSubtitle =
    step === 'quiz'
      ? 'Personalizando o plano'
      : step === 'chart'
        ? 'Diagnóstico de 7 dias'
        : 'Timer de saída gradual';

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden bg-off-white px-4 py-5 sm:py-8"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 22%, var(--token-primary-soft) 0%, var(--token-off-white) 52%, var(--token-surface-muted) 100%)',
        }}
      >
        {isTouchMode ? <TouchCursorOverlay /> : null}

        {/* Moldura mobile suave de estúdio em um único LayoutGroup contínuo */}
        <LayoutGroup id="motion-pet-flow">
          <DeviceFrame enabled={isFrameMode} isSplash={showSplash}>
            {showSplash ? (
              <SplashIntro
                key={`splash-${cycleKey}`}
                onComplete={handleSplashComplete}
              />
            ) : (
              <>
                {/* Indicador discreto das 5 etapas no topo do card + voo Hero da marca */}
                <motion.div
                  layout="position"
                  className="mb-4 sm:mb-5 flex items-center justify-between"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-2">
                    <BrandMark
                      size={22}
                      variant="on-surface"
                      layoutId="brand-mark"
                      layoutTransition={SPRING_HERO}
                    />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted/80">
                      CãoCalmo
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {MOTION_STEPS.map((stepKey, idx) => {
                      const isCurrent = idx === currentStepIndex;
                      const isPassed = idx < currentStepIndex;
                      return (
                        <span
                          key={stepKey}
                          className="relative h-1.5 w-4 overflow-hidden rounded-full bg-surface-muted"
                        >
                          {isCurrent ? (
                            <motion.span
                              layoutId="living-card-step-pill"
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
                </motion.div>

                {/* Cabeçalho persistente do pet para quiz -> chart -> timer (recebe o voo Hero de name -> quiz) */}
                {showPetHeader ? (
                  <motion.div
                    layout="position"
                    className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-border-subtle/80 bg-off-white/75 px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="relative flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-visible">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-1.5 rounded-full bg-primary-soft/80"
                        />
                        <PetCelebrationBurst burstKey={burstKey} />
                        <DogAvatar
                          variant={selectedVariant}
                          mood={headerMood}
                          size={68}
                          layoutId={`pet-avatar-${selectedVariant}`}
                          layoutTransition={SPRING_HERO}
                          ariaLabel={`Avatar de ${displayName}`}
                        />
                      </div>

                      <motion.div layout="position" className="min-w-0">
                        <p className="truncate text-[16px] font-bold leading-tight text-text-main">
                          {displayName}
                        </p>
                        <p className="mt-0.5 truncate text-[12px] font-medium text-text-muted">
                          {headerSubtitle}
                        </p>
                      </motion.div>
                    </div>

                    {step === 'timer' ? (
                      <motion.div
                        layout="position"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={SPRING_SNAPPY}
                        className="flex shrink-0 items-center gap-1 rounded-full border border-border-subtle bg-surface px-2.5 py-1 text-[12px] font-semibold text-text-muted"
                      >
                        <span>Meta:</span>
                        <OdometerNumber
                          value={targetSeconds}
                          suffix="s"
                          className="text-[13px] font-bold text-text-main"
                        />
                      </motion.div>
                    ) : null}
                  </motion.div>
                ) : null}

                {/* Fluxo contínuo das 5 etapas sem AnimatePresence mode="wait" bloqueando layoutId */}
                {step === 'select' ? (
                  <StepSelectPet
                    key={`select-${cycleKey}`}
                    onSelectVariant={handleSelectVariant}
                  />
                ) : null}

                {step === 'name' ? (
                  <StepNamePet
                    key={`name-${cycleKey}`}
                    variant={selectedVariant}
                    dogName={dogName}
                    onDogNameChange={setDogName}
                    onContinue={handleContinueToQuiz}
                    onBack={handleBackToSelect}
                  />
                ) : null}

                {step === 'quiz' ? (
                  <StepMiniQuiz
                    key={`quiz-${cycleKey}`}
                    dogName={displayName}
                    selectedPain={selectedPainId}
                    selectedAloneTime={selectedAloneTime}
                    onPetReact={() => triggerQuickPetReaction(true)}
                    onComplete={handleCompleteQuiz}
                  />
                ) : null}

                {step === 'chart' ? (
                  <ActTwoDiagnostic
                    key={`chart-${cycleKey}`}
                    dogName={displayName}
                    pain={activePain}
                    initialTargetSeconds={targetSeconds}
                    onStartTraining={handleStartTraining}
                  />
                ) : null}

                {step === 'timer' ? (
                  <ActThreeTimer
                    key={`timer-${cycleKey}`}
                    dogName={displayName}
                    targetSeconds={targetSeconds}
                    fastMode={fastMode}
                    onTargetSecondsChange={setTargetSeconds}
                    onReactionChange={handleTimerReaction}
                  />
                ) : null}
              </>
            )}
          </DeviceFrame>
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
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SMOOTH}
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
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SMOOTH}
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
