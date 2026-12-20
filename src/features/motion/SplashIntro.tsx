'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import { BrandMark } from './BrandMark';
import { MaskedText } from './MaskedText';
import { RunningDogSvg, type RunningDogMode } from './RunningDogSvg';
import { SPRING_HERO, SPRING_SMOOTH } from './springs';

interface SplashIntroProps {
  onComplete: () => void;
}

type SplashPhase = 'run' | 'bite' | 'pull' | 'brand';

export function SplashIntro({ onComplete }: SplashIntroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<SplashPhase>(
    prefersReducedMotion ? 'brand' : 'run',
  );
  const [brandRevealed, setBrandRevealed] = useState(
    Boolean(prefersReducedMotion),
  );

  // MotionValue único compartilhado entre a cortina e o cão puxando (0 -> 1)
  const pullProgress = useMotionValue(prefersReducedMotion ? 1 : 0);

  // Posição de corrida inicial do cão dentro da cortina (-115% fora à esquerda -> 0% colado na fitinha direita)
  const dogRunX = useMotionValue(prefersReducedMotion ? '0%' : '-115%');

  // Cortina e cão usam exatamente o mesmo transform derivado de pullProgress
  const curtainX = useTransform(pullProgress, [0, 1], ['0%', '-105%']);
  const curtainShadowOpacity = useTransform(pullProgress, [0, 0.85, 1], [1, 0.7, 0]);
  const ribbonScaleX = useTransform(pullProgress, [0, 0.12, 0.8, 1], [1, 1.24, 1.12, 1]);

  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishSplash = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  }, []);

  // Dispara MaskedText somente quando a cortina cruzar ~40% da tela
  useMotionValueEvent(pullProgress, 'change', (latest) => {
    if (latest >= 0.4 && !brandRevealed) {
      setBrandRevealed(true);
    }
  });

  useEffect(() => {
    completedRef.current = false;

    if (prefersReducedMotion) {
      pullProgress.set(1);
      setPhase('brand');
      setBrandRevealed(true);

      const reducedTimer = window.setTimeout(() => {
        finishSplash();
      }, 900);

      return () => {
        window.clearTimeout(reducedTimer);
      };
    }

    // Reset rigoroso para suportar Reiniciar desde 0.0s
    pullProgress.set(0);
    dogRunX.set('-115%');
    setPhase('run');
    setBrandRevealed(false);

    const timeouts: number[] = [];
    const activeAnimations: Array<{ stop: () => void }> = [];

    // 0.0s – 1.05s: cão entra correndo da esquerda até alcançar a fitinha na borda direita
    const runAnim = animate(dogRunX, '0%', {
      duration: 1.05,
      ease: [0.22, 0.88, 0.36, 1],
    });
    activeAnimations.push(runAnim);

    // 1.05s – 1.30s: micro-pausa de antecipação (bite) segurando a fitinha
    timeouts.push(
      window.setTimeout(() => {
        setPhase('bite');
      }, 1050),
    );

    // 1.30s – 2.25s: puxão sincronizado (pullProgress 0 -> 1)
    timeouts.push(
      window.setTimeout(() => {
        setPhase('pull');
        const pullAnim = animate(pullProgress, 1, {
          duration: 0.95,
          ease: [0.32, 0.72, 0, 1],
        });
        activeAnimations.push(pullAnim);
      }, 1300),
    );

    // 2.25s – 3.45s: respiro da marca (~1.2s)
    timeouts.push(
      window.setTimeout(() => {
        setPhase('brand');
        setBrandRevealed(true);
      }, 2250),
    );

    // 3.45s: avança automaticamente para select com voo layoutId="brand-mark"
    timeouts.push(
      window.setTimeout(() => {
        finishSplash();
      }, 3450),
    );

    return () => {
      timeouts.forEach((id) => window.clearTimeout(id));
      activeAnimations.forEach((ctrl) => ctrl.stop());
    };
  }, [dogRunX, finishSplash, prefersReducedMotion, pullProgress]);

  const dogMode: RunningDogMode =
    phase === 'run' ? 'run' : phase === 'bite' ? 'bite' : phase === 'pull' ? 'pull' : 'idle';

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label="Introdução CãoCalmo — toque para avançar"
      onClick={finishSplash}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          finishSplash();
        }
      }}
      initial={{ opacity: prefersReducedMotion ? 0 : 1 }}
      animate={{ opacity: 1 }}
      transition={{ duration: prefersReducedMotion ? 0.35 : 0.2 }}
      className="relative h-full w-full cursor-pointer select-none overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {/* CAMADA INFERIOR (FIXA) — REVELAÇÃO DA MARCA */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center bg-primary"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--token-primary-soft) 18%, var(--token-primary)) 0%, var(--token-primary) 54%, var(--token-primary-hover) 100%)',
        }}
      >
        {/* Brilho diagonal sutil */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-12 w-28 -skew-x-12"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, color-mix(in srgb, var(--token-surface) 14%, transparent) 50%, transparent 100%)',
          }}
          initial={{ x: '-220%' }}
          animate={brandRevealed ? { x: ['-220%', '260%'] } : { x: '-220%' }}
          transition={{ duration: 1.5, delay: 0.15, ease: 'easeInOut' }}
        />

        {/* Logo flutuante + dois anéis finos pulsando */}
        <div className="relative mb-6 flex h-32 w-32 items-center justify-center">
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 rounded-full border border-surface/25"
            animate={
              prefersReducedMotion
                ? { opacity: 0.35, scale: 1 }
                : { scale: [0.92, 1.14, 0.92], opacity: [0.45, 0.12, 0.45] }
            }
            transition={{
              duration: 2.6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-full border border-surface/35"
            animate={
              prefersReducedMotion
                ? { opacity: 0.45, scale: 1 }
                : { scale: [0.95, 1.09, 0.95], opacity: [0.55, 0.2, 0.55] }
            }
            transition={{
              duration: 2.6,
              delay: 0.45,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          <motion.div
            animate={
              prefersReducedMotion
                ? { y: 0 }
                : { y: [0, -6, 0] }
            }
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <BrandMark
              size={76}
              variant="on-primary"
              layoutId="brand-mark"
              layoutTransition={SPRING_HERO}
            />
          </motion.div>
        </div>

        {/* Nome e subtítulo disparados quando a cortina cruza ~40% */}
        <div className="min-h-[68px] flex flex-col items-center">
          {brandRevealed ? (
            <>
              <MaskedText
                as="h1"
                delay={0.02}
                className="text-[28px] font-bold leading-tight tracking-tight text-surface"
                wrapperClassName="mb-1.5"
              >
                CãoCalmo
              </MaskedText>
              <MaskedText
                as="p"
                delay={0.12}
                className="text-[14px] font-medium leading-snug text-surface/85"
              >
                Seu cão tranquilo em apartamento
              </MaskedText>
            </>
          ) : null}
        </div>

        {/* Linha fina de respiro na base (scaleX: 0 -> 1) */}
        <div className="absolute inset-x-10 bottom-8 flex flex-col items-center gap-2.5">
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-surface/20">
            <motion.div
              className="h-full w-full origin-left rounded-full bg-surface/85"
              initial={{ scaleX: 0 }}
              animate={
                phase === 'brand'
                  ? { scaleX: 1 }
                  : { scaleX: 0 }
              }
              transition={{
                duration: prefersReducedMotion ? 0.85 : 1.15,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </div>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: brandRevealed ? 0.65 : 0 }}
            transition={SPRING_SMOOTH}
            className="text-[11px] font-medium tracking-wide text-surface"
          >
            Toque para pular
          </motion.span>
        </div>
      </div>

      {/* CAMADA SUPERIOR (CORTINA MÓVEL) — GUIADA PELO MESMO pullProgress */}
      {!prefersReducedMotion ? (
        <motion.div
          style={{ x: curtainX }}
          className="absolute inset-0 z-10 will-change-transform bg-surface"
        >
          {/* Sombra suave projetada à direita da cortina */}
          <motion.div
            aria-hidden="true"
            style={{
              opacity: curtainShadowOpacity,
              background:
                'linear-gradient(90deg, color-mix(in srgb, var(--token-text-main) 14%, transparent) 0%, transparent 100%)',
            }}
            className="pointer-events-none absolute inset-y-0 left-full w-7"
          />

          {/* Fundo suave off-white sutil dentro da cortina */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 34%, var(--token-surface) 0%, var(--token-off-white) 100%)',
            }}
          />

          {/* Linha / chão minimalista por onde o cão corre */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-[56%] h-[2px] rounded-full bg-border-subtle/80"
          />

          {/* Fitinha/aba vertical na borda direita da cortina */}
          <motion.div
            aria-hidden="true"
            style={{
              scaleX: ribbonScaleX,
              transformOrigin: 'right center',
              boxShadow:
                '2px 4px 10px -2px color-mix(in srgb, var(--token-text-main) 18%, transparent)',
            }}
            animate={
              phase === 'bite'
                ? { scaleY: [1, 1.12, 0.96, 1.04], x: [0, -2, 0] }
                : { scaleY: 1, x: 0 }
            }
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="pointer-events-none absolute right-0 top-[calc(56%-64px)] flex h-[44px] w-[14px] items-center justify-center rounded-l-full bg-primary"
          >
            <span className="h-5 w-[2px] rounded-full bg-surface/55" />
          </motion.div>

          {/* Cãozinho correndo até a fitinha e puxando a cortina em sincronia exata */}
          <motion.div
            style={{ x: dogRunX }}
            className="pointer-events-none absolute inset-x-0 top-[calc(56%-85px)] flex justify-end pr-[3px] will-change-transform"
          >
            <RunningDogSvg mode={dogMode} facing="right" size={134} />
          </motion.div>
        </motion.div>
      ) : null}
    </motion.div>
  );
}
