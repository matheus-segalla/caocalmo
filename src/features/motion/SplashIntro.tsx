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

const CALM_PILLARS = [
  'Xixi no lugar',
  'Menos latidos',
  'Paz ao sair',
] as const;

const LIGHT_MOTES = [
  { id: 'm1', x: '18%', y: '70%', size: 4, drift: -26, duration: 5.2, delay: 0.1 },
  { id: 'm2', x: '82%', y: '66%', size: 3.5, drift: -30, duration: 5.8, delay: 0.6 },
  { id: 'm3', x: '26%', y: '34%', size: 3, drift: -22, duration: 4.9, delay: 0.35 },
  { id: 'm4', x: '76%', y: '28%', size: 4.5, drift: -24, duration: 6.1, delay: 0.9 },
  { id: 'm5', x: '54%', y: '78%', size: 3, drift: -20, duration: 5.4, delay: 0.5 },
] as const;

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

  // Posição de corrida inicial do cão dentro da cortina (-102% fora à esquerda -> 0% colado na fitinha direita)
  const dogRunX = useMotionValue(prefersReducedMotion ? '0%' : '-102%');

  // Cortina, cão, fitinha e legenda suave derivam do mesmo pullProgress
  const curtainX = useTransform(pullProgress, [0, 1], ['0%', '-105%']);
  const curtainShadowOpacity = useTransform(
    pullProgress,
    [0, 0.85, 1],
    [1, 0.7, 0],
  );
  const ribbonScaleX = useTransform(
    pullProgress,
    [0, 0.14, 0.82, 1],
    [1, 1.22, 1.1, 1],
  );
  const curtainCaptionOpacity = useTransform(pullProgress, [0, 0.3], [1, 0]);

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

  // Dispara revelação editorial da marca quando a cortina cruza ~34%
  useMotionValueEvent(pullProgress, 'change', (latest) => {
    if (latest >= 0.34 && !brandRevealed) {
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
      }, 1100);

      return () => {
        window.clearTimeout(reducedTimer);
      };
    }

    // Reset rigoroso para suportar Reiniciar desde 0.0s
    pullProgress.set(0);
    dogRunX.set('-102%');
    setPhase('run');
    setBrandRevealed(false);

    const timeouts: number[] = [];
    const activeAnimations: Array<{ stop: () => void }> = [];

    // 0.00s – 1.65s: cão entra correndo mais calmo da esquerda até a fitinha
    const runAnim = animate(dogRunX, '0%', {
      duration: 1.65,
      ease: [0.25, 0.82, 0.32, 1],
    });
    activeAnimations.push(runAnim);

    // 1.65s – 2.00s: micro-pausa calma de antecipação (bite)
    timeouts.push(
      window.setTimeout(() => {
        setPhase('bite');
      }, 1650),
    );

    // 2.00s – 3.45s: puxão lento e fluido sincronizado (pullProgress 0 -> 1)
    timeouts.push(
      window.setTimeout(() => {
        setPhase('pull');
        const pullAnim = animate(pullProgress, 1, {
          duration: 1.45,
          ease: [0.22, 0.84, 0.24, 1],
        });
        activeAnimations.push(pullAnim);
      }, 2000),
    );

    // 3.45s – 5.25s: respiro sereno da marca (~1.8s)
    timeouts.push(
      window.setTimeout(() => {
        setPhase('brand');
        setBrandRevealed(true);
      }, 3450),
    );

    // 5.25s: avança suavemente para select com voo layoutId="brand-mark"
    timeouts.push(
      window.setTimeout(() => {
        finishSplash();
      }, 5250),
    );

    return () => {
      timeouts.forEach((id) => window.clearTimeout(id));
      activeAnimations.forEach((ctrl) => ctrl.stop());
    };
  }, [dogRunX, finishSplash, prefersReducedMotion, pullProgress]);

  const dogMode: RunningDogMode =
    phase === 'run'
      ? 'run'
      : phase === 'bite'
        ? 'bite'
        : phase === 'pull'
          ? 'pull'
          : 'idle';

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
      transition={{ duration: prefersReducedMotion ? 0.5 : 0.25 }}
      className="relative h-full w-full cursor-pointer select-none overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {/* CAMADA INFERIOR (FIXA) — REVELAÇÃO EDITORIAL SERENA DA MARCA */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-between px-6 pt-11 pb-7 text-center bg-primary"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 24%, color-mix(in srgb, var(--token-primary-soft) 24%, var(--token-primary)) 0%, var(--token-primary) 46%, var(--token-primary-hover) 78%, color-mix(in srgb, var(--token-accent) 68%, var(--token-primary-hover)) 100%)',
        }}
      >
        {/* Blobs radiais suaves respirando devagar (sem blur() para manter 60fps puros na GPU) */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full will-change-transform"
          style={{
            background:
              'radial-gradient(circle, color-mix(in srgb, var(--token-primary-soft) 20%, transparent) 0%, transparent 70%)',
          }}
          animate={
            prefersReducedMotion
              ? { opacity: 0.65, scale: 1 }
              : { scale: [0.96, 1.05, 0.96], opacity: [0.55, 0.85, 0.55] }
          }
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 right-[-40px] h-64 w-64 rounded-full will-change-transform"
          style={{
            background:
              'radial-gradient(circle, color-mix(in srgb, var(--token-surface) 14%, transparent) 0%, transparent 72%)',
          }}
          animate={
            prefersReducedMotion
              ? { opacity: 0.5, scale: 1 }
              : { scale: [1.04, 0.96, 1.04], opacity: [0.35, 0.65, 0.35] }
          }
          transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Motivo arquitetônico sutil: arco de janela iluminada + horizonte suave de apartamento calmo */}
        <svg
          aria-hidden="true"
          viewBox="0 0 390 540"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d="M 80 540 L 80 185 A 115 115 0 0 1 310 185 L 310 540"
            fill="var(--token-surface)"
            fillOpacity="0.045"
            stroke="var(--token-primary-soft)"
            strokeOpacity="0.14"
            strokeWidth="1.2"
          />
          <path
            d="M 104 540 L 104 188 A 91 91 0 0 1 286 188 L 286 540"
            fill="none"
            stroke="var(--token-surface)"
            strokeOpacity="0.1"
            strokeWidth="1"
          />
          <path
            d="M 0 436 Q 108 404 198 424 T 390 412 L 390 540 L 0 540 Z"
            fill="var(--token-primary-soft)"
            fillOpacity="0.08"
          />
          <path
            d="M 0 462 Q 130 438 232 458 T 390 448 L 390 540 L 0 540 Z"
            fill="var(--token-surface)"
            fillOpacity="0.06"
          />
        </svg>

        {/* Poeirinhas suaves de luz matinal subindo lentamente */}
        {!prefersReducedMotion ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {LIGHT_MOTES.map((mote) => (
              <motion.span
                key={mote.id}
                className="absolute rounded-full bg-surface/40 will-change-transform"
                style={{
                  left: mote.x,
                  top: mote.y,
                  width: mote.size,
                  height: mote.size,
                }}
                animate={
                  brandRevealed
                    ? {
                        y: [0, mote.drift],
                        opacity: [0, 0.7, 0],
                        scale: [0.8, 1.1, 0.85],
                      }
                    : { opacity: 0 }
                }
                transition={{
                  duration: mote.duration,
                  delay: mote.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>
        ) : null}

        {/* Pílula editorial discreta no topo */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={
            brandRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }
          }
          transition={{ ...SPRING_SMOOTH, delay: 0.08 }}
          className="relative z-10 mb-0 inline-flex shrink-0 items-center gap-2 rounded-full border border-surface/20 bg-surface/10 px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-surface/85"
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-primary-soft"
          />
          <span>Rotina de calma · 7 dias</span>
        </motion.div>

        {/* Zona central: Medalhão + Tipografia editorial + Pilares */}
        <div className="relative z-10 my-auto flex w-full flex-col items-center py-2">
          {/* Medalhão central com halo radial + anel orbital tracejado + anel respirando */}
          <div className="relative z-10 mb-4 flex h-32 w-32 items-center justify-center">
            {/* Halo radial luminoso atrás da marca */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, color-mix(in srgb, var(--token-surface) 18%, transparent) 0%, color-mix(in srgb, var(--token-surface) 6%, transparent) 48%, transparent 72%)',
              }}
            />

            {/* Anel orbital externo ultra-fino tracejado girando lentamente */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 128 128"
              className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
              animate={prefersReducedMotion ? { rotate: 0 } : { rotate: 360 }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            >
              <circle
                cx="64"
                cy="64"
                r="60"
                fill="none"
                stroke="var(--token-surface)"
                strokeOpacity="0.22"
                strokeWidth="1"
                strokeDasharray="4 7"
              />
            </motion.svg>

            {/* Anel interno suave respirando */}
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-full border border-surface/30 bg-surface/10 will-change-transform"
              animate={
                prefersReducedMotion
                  ? { opacity: 0.45, scale: 1 }
                  : { scale: [0.96, 1.08, 0.96], opacity: [0.55, 0.25, 0.55] }
              }
              transition={{
                duration: 4.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            <motion.div
              animate={prefersReducedMotion ? { y: 0 } : { y: [0, -5, 0] }}
              transition={{
                duration: 3.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="relative z-10"
            >
              <BrandMark
                size={70}
                variant="on-primary"
                layoutId="brand-mark"
                layoutTransition={SPRING_HERO}
              />
            </motion.div>
          </div>

          {/* Tipografia editorial + divisor ornamental + 3 pilares */}
          <div className="relative z-10 flex min-h-[120px] w-full flex-col items-center">
            {brandRevealed ? (
              <>
                <MaskedText
                  as="h1"
                  delay={0.06}
                  className="text-[30px] sm:text-[32px] font-bold leading-tight tracking-[-0.02em] text-surface"
                  wrapperClassName="mb-2"
                >
                  CãoCalmo
                </MaskedText>

                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{
                    duration: 0.7,
                    delay: 0.22,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mb-2.5 block h-[1.5px] w-10 origin-center rounded-full bg-surface/35 will-change-transform"
                />

                <MaskedText
                  as="p"
                  delay={0.2}
                  className="max-w-[260px] text-[14px] font-medium leading-relaxed text-surface/85"
                >
                  Seu cão tranquilo em apartamento
                </MaskedText>

                <div
                  className="mt-4 flex flex-wrap items-center justify-center gap-1.5"
                  aria-label="Pilares do método"
                >
                  {CALM_PILLARS.map((pillar, idx) => (
                    <motion.span
                      key={pillar}
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        ...SPRING_SMOOTH,
                        delay: 0.34 + idx * 0.08,
                      }}
                      className="whitespace-nowrap rounded-full border border-surface/15 bg-surface/8 px-2.5 py-0.5 text-[10.5px] font-medium text-surface/85"
                    >
                      {pillar}
                    </motion.span>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        </div>

        {/* Rodapé refinado em fluxo flex (nunca colide com os pilares) */}
        <div className="relative z-10 flex shrink-0 flex-col items-center gap-2 pt-2">
          <div className="h-[2.5px] w-36 overflow-hidden rounded-full bg-surface/20">
            <motion.div
              className="h-full w-full origin-left rounded-full bg-surface/85 will-change-transform"
              initial={{ scaleX: 0 }}
              animate={phase === 'brand' ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{
                duration: prefersReducedMotion ? 1.0 : 1.75,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </div>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: brandRevealed ? 0.72 : 0 }}
            transition={SPRING_SMOOTH}
            className="text-[11px] font-medium tracking-wide text-surface"
          >
            Toque para continuar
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

          {/* Legenda discreta e acolhedora na parte superior da cortina */}
          <motion.div
            style={{ opacity: curtainCaptionOpacity }}
            className="pointer-events-none absolute inset-x-0 top-[24%] text-center"
          >
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_SMOOTH, delay: 0.25 }}
              className="text-[12px] font-medium tracking-wide text-text-muted/70"
            >
              Preparando um ambiente calmo...
            </motion.p>
          </motion.div>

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
            transition={{ duration: 0.32, ease: 'easeOut' }}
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
