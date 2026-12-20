'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, PawPrint, Play, RotateCcw, Square } from 'lucide-react';
import {
  calculateNextExitTarget,
  type ExitReaction,
} from '@/lib/rules/exitTimer';
import { MaskedText } from './MaskedText';
import { OdometerNumber } from './OdometerNumber';
import { SPRING_SMOOTH, SPRING_SNAPPY } from './springs';

interface ActThreeTimerProps {
  dogName: string;
  targetSeconds: number;
  fastMode: boolean;
  onTargetSecondsChange: (nextTarget: number) => void;
}

type TimerPhase = 'ready' | 'running' | 'paused' | 'awaiting-reaction' | 'feedback';

const RING_RADIUS = 78;
const RING_VIEWBOX = 192;
const RING_CENTER = RING_VIEWBOX / 2;

const REACTION_OPTIONS: ReadonlyArray<{
  id: ExitReaction;
  label: string;
  toneClass: string;
}> = [
  {
    id: 'calm',
    label: 'Ficou calmo',
    toneClass:
      'border-primary/25 bg-primary-soft/75 text-primary hover:border-primary hover:bg-primary-soft',
  },
  {
    id: 'restless',
    label: 'Inquietação leve',
    toneClass:
      'border-warning/30 bg-warning-soft/80 text-warning hover:border-warning hover:bg-warning-soft',
  },
  {
    id: 'barked',
    label: 'Latiu/chorou',
    toneClass:
      'border-danger/30 bg-danger-soft/80 text-danger hover:border-danger hover:bg-danger-soft',
  },
];

export function ActThreeTimer({
  dogName,
  targetSeconds,
  fastMode,
  onTargetSecondsChange,
}: ActThreeTimerProps) {
  const [phase, setPhase] = useState<TimerPhase>('ready');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [selectedReaction, setSelectedReaction] = useState<ExitReaction | null>(
    null,
  );
  const [displayedTarget, setDisplayedTarget] = useState(targetSeconds);

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const speedRef = useRef<number>(fastMode ? 10 : 1);

  useEffect(() => {
    speedRef.current = fastMode ? 10 : 1;
  }, [fastMode]);

  useEffect(() => {
    setDisplayedTarget(targetSeconds);
  }, [targetSeconds]);

  const targetMs = targetSeconds * 1000;
  const progress =
    phase === 'feedback'
      ? 1
      : Math.min(1, Math.max(0, targetMs > 0 ? elapsedMs / targetMs : 0));

  const remainingSeconds = Math.max(
    0,
    Math.ceil((targetMs - elapsedMs) / 1000),
  );

  useEffect(() => {
    if (phase !== 'running') {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = (now - lastFrameRef.current) * speedRef.current;
      lastFrameRef.current = now;

      let reachedGoal = false;
      setElapsedMs((prev) => {
        const next = prev + delta;
        if (next >= targetMs) {
          reachedGoal = true;
          return targetMs;
        }
        return next;
      });

      if (reachedGoal) {
        setPhase('awaiting-reaction');
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
    };
  }, [phase, targetMs]);

  function handleToggleRun() {
    if (phase === 'running') {
      setPhase('paused');
    } else if (phase === 'ready' || phase === 'paused') {
      setPhase('running');
    }
  }

  function handleFinishEarly() {
    setPhase('awaiting-reaction');
  }

  function handleSelectReaction(reaction: ExitReaction) {
    const nextTarget = calculateNextExitTarget(targetSeconds, reaction);
    setSelectedReaction(reaction);
    setPhase('feedback');
    setDisplayedTarget(nextTarget);
    onTargetSecondsChange(nextTarget);
  }

  function handleNewCycle() {
    setElapsedMs(0);
    setSelectedReaction(null);
    setPhase('ready');
  }

  const ringStrokeColor =
    phase === 'feedback' && selectedReaction === 'restless'
      ? 'var(--token-warning)'
      : phase === 'feedback' && selectedReaction === 'barked'
        ? 'var(--token-danger)'
        : 'var(--token-primary)';

  const feedbackBanner =
    selectedReaction === 'calm'
      ? {
          title: 'Próximo treino ajustado',
          subtitle: 'Progresso calmo confirmado',
          classes: 'border-primary/20 bg-primary-soft/75 text-primary',
        }
      : selectedReaction === 'restless'
        ? {
            title: 'Meta mantida com calma',
            subtitle: 'Vamos consolidar esse tempo',
            classes: 'border-warning/25 bg-warning-soft/85 text-warning',
          }
        : {
            title: 'Ritmo ajustado sem pressa',
            subtitle: 'Passo menor para dar segurança',
            classes: 'border-danger/25 bg-danger-soft/85 text-danger',
          };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={SPRING_SMOOTH}
      className="flex flex-col items-center"
    >
      {/* Cabeçalho compacto com continuidade do avatar */}
      <div className="mb-4 flex w-full items-center justify-between">
        <div className="flex items-center gap-2.5">
          <motion.div
            layoutId="living-card-avatar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/15 bg-primary-soft text-primary"
            transition={SPRING_SMOOTH}
          >
            <PawPrint className="h-4 w-4" strokeWidth={2.2} />
          </motion.div>
          <div>
            <MaskedText
              as="span"
              className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary"
            >
              Timer de saída
            </MaskedText>
            <MaskedText
              as="h2"
              delay={0.05}
              className="text-[16px] font-bold leading-tight text-text-main"
            >
              {`Treino de ${dogName}`}
            </MaskedText>
          </div>
        </div>

        {/* Badge da meta atual (rola ao vivo com OdometerNumber) */}
        <div className="flex items-center gap-1 rounded-full border border-border-subtle bg-off-white px-3 py-1.5 text-[12px] font-semibold text-text-muted">
          <span>Meta:</span>
          <OdometerNumber
            value={displayedTarget}
            suffix="s"
            className="text-[13px] font-bold text-text-main"
          />
        </div>
      </div>

      {/* Timer circular em SVG */}
      <div className="relative mb-5 flex h-[192px] w-[192px] items-center justify-center">
        {/* Pulso suave na cor primária quando Ficou calmo */}
        <AnimatePresence>
          {phase === 'feedback' && selectedReaction === 'calm' ? (
            <motion.span
              key="calm-pulse-ring"
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-full border-2 border-primary/45 will-change-transform"
              initial={{ scale: 0.92, opacity: 0.65 }}
              animate={{ scale: 1.18, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          ) : null}
        </AnimatePresence>

        <svg
          viewBox={`0 0 ${RING_VIEWBOX} ${RING_VIEWBOX}`}
          className="h-full w-full -rotate-90"
          aria-hidden="true"
        >
          {/* Trilha */}
          <circle
            cx={RING_CENTER}
            cy={RING_CENTER}
            r={RING_RADIUS}
            fill="none"
            stroke="var(--token-surface-muted)"
            strokeWidth="10"
          />

          {/* Anel de progresso suave */}
          <motion.circle
            cx={RING_CENTER}
            cy={RING_CENTER}
            r={RING_RADIUS}
            fill="none"
            stroke={ringStrokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: progress }}
            transition={
              phase === 'running'
                ? { duration: 0.08, ease: 'linear' }
                : SPRING_SMOOTH
            }
          />
        </svg>

        {/* Centro do anel: Odômetro ou Checkmark SVG */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <AnimatePresence mode="popLayout" initial={false}>
            {phase === 'feedback' ? (
              <motion.div
                key="center-feedback"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={SPRING_SNAPPY}
                className="flex flex-col items-center"
              >
                {selectedReaction === 'calm' ? (
                  <svg
                    viewBox="0 0 44 44"
                    className="mb-1.5 h-10 w-10 text-primary"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M 11 23 L 19 31 L 34 15"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>
                ) : (
                  <span
                    className={`mb-1.5 inline-block h-2.5 w-2.5 rounded-full ${
                      selectedReaction === 'restless'
                        ? 'bg-warning'
                        : 'bg-danger'
                    }`}
                  />
                )}

                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-text-muted">
                  Nova meta
                </span>
                <OdometerNumber
                  value={displayedTarget}
                  suffix="s"
                  className="mt-0.5 text-[30px] font-bold tracking-tight text-text-main"
                  suffixClassName="text-[18px] font-semibold text-text-muted"
                />
              </motion.div>
            ) : (
              <motion.div
                key="center-countdown"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={SPRING_SNAPPY}
                className="flex flex-col items-center"
              >
                <OdometerNumber
                  value={remainingSeconds}
                  suffix="s"
                  className="text-[44px] font-bold tracking-tight text-text-main"
                  suffixClassName="text-[22px] font-semibold text-text-muted"
                />
                <span className="mt-1.5 text-[12px] font-medium text-text-muted">
                  {phase === 'running'
                    ? 'Em andamento'
                    : phase === 'paused'
                      ? 'Pausado'
                      : phase === 'awaiting-reaction'
                        ? 'Treino concluído'
                        : `Meta: ${targetSeconds}s`}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Controles / Reações / Novo ciclo */}
      <div className="w-full">
        <AnimatePresence mode="popLayout" initial={false}>
          {phase === 'ready' || phase === 'running' || phase === 'paused' ? (
            <motion.div
              key="timer-controls"
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING_SNAPPY}
              className="flex flex-col gap-2.5"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={handleToggleRun}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-[15px] font-semibold text-surface shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {phase === 'running' ? (
                  <>
                    <Pause className="h-4 w-4" strokeWidth={2.3} />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" strokeWidth={2.3} />
                    <span>{phase === 'paused' ? 'Retomar' : 'Iniciar'}</span>
                  </>
                )}
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={handleFinishEarly}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-border-subtle bg-off-white px-4 py-2.5 text-[14px] font-semibold text-text-main transition-colors hover:border-primary/35 hover:bg-primary-soft/45"
              >
                <Square className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Concluir treino</span>
              </motion.button>
            </motion.div>
          ) : phase === 'awaiting-reaction' ? (
            <motion.div
              key="reaction-buttons"
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={SPRING_SNAPPY}
              className="flex flex-col gap-2"
            >
              <p className="mb-1 text-center text-[13px] font-semibold text-text-muted">
                Como {dogName} reagiu?
              </p>
              {REACTION_OPTIONS.map((option, index) => (
                <motion.button
                  key={option.id}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    ...SPRING_SNAPPY,
                    delay: index * 0.045,
                  }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleSelectReaction(option.id)}
                  className={`flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-2xl border px-4 py-2.5 text-[14px] font-semibold transition-colors ${option.toneClass}`}
                >
                  {option.label}
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="feedback-actions"
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING_SNAPPY}
              className="flex flex-col gap-3"
            >
              <div
                className={`rounded-2xl border px-4 py-3 text-center ${feedbackBanner.classes}`}
              >
                <p className="text-[14px] font-bold">{feedbackBanner.title}</p>
                <p className="mt-0.5 text-[12px] opacity-85">
                  {feedbackBanner.subtitle}
                </p>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={handleNewCycle}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-[15px] font-semibold text-surface shadow-sm transition-colors hover:bg-primary-hover"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={2.2} />
                <span>Novo ciclo</span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
