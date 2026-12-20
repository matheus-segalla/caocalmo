'use client';

import { motion, type Transition } from 'framer-motion';
import {
  SPRING_BOUNCY,
  SPRING_HERO,
  type DogMood,
  type DogVariant,
} from './springs';

interface DogAvatarProps {
  variant: DogVariant;
  mood?: DogMood;
  size?: number;
  layoutId?: string;
  layoutTransition?: Transition;
  className?: string;
  ariaLabel?: string;
}

interface CoatPalette {
  fur: string;
  furShade: string;
  belly: string;
  ear: string;
  earInner: string;
  patch: string;
  nose: string;
  outline: string;
  cheek: string;
  tongue: string;
  collar: string;
  collarTag: string;
}

const COAT_PALETTES: Record<DogVariant, CoatPalette> = {
  filhote: {
    fur: '#F5E7D0',
    furShade: '#E8D3B5',
    belly: '#FCF7EE',
    ear: '#BA8150',
    earInner: '#DFB594',
    patch: '#C98E5B',
    nose: '#3C322D',
    outline: '#5A4638',
    cheek: '#E8A598',
    tongue: '#E28984',
    collar: '#2D6A5B',
    collarTag: '#E6B86A',
  },
  pequeno: {
    fur: '#F1CCA0',
    furShade: '#E2B47E',
    belly: '#FFF7EA',
    ear: '#DDA66B',
    earInner: '#ECC0B2',
    patch: '#FFF7EA',
    nose: '#3A312D',
    outline: '#5D4634',
    cheek: '#ECA79C',
    tongue: '#E28984',
    collar: '#2D6A5B',
    collarTag: '#E6B86A',
  },
  caramelo: {
    fur: '#D99452',
    furShade: '#C47D3D',
    belly: '#F5E5CC',
    ear: '#B46F34',
    earInner: '#D99C6B',
    patch: '#F5E5CC',
    nose: '#382E2A',
    outline: '#543A26',
    cheek: '#E59A8B',
    tongue: '#E28984',
    collar: '#2D6A5B',
    collarTag: '#E6B86A',
  },
  grande: {
    fur: '#E4BA7A',
    furShade: '#D1A25E',
    belly: '#F6E7CA',
    ear: '#C4924E',
    earInner: '#DCB37B',
    patch: '#F6E7CA',
    nose: '#39302C',
    outline: '#56412A',
    cheek: '#E5A194',
    tongue: '#E28984',
    collar: '#2D6A5B',
    collarTag: '#E6B86A',
  },
};

const VARIANT_TIMING: Record<
  DogVariant,
  { breathDelay: number; blinkRepeatDelay: number; tailOffset: number }
> = {
  filhote: { breathDelay: 0, blinkRepeatDelay: 3.1, tailOffset: 0 },
  pequeno: { breathDelay: 0.45, blinkRepeatDelay: 3.8, tailOffset: 0.2 },
  caramelo: { breathDelay: 0.9, blinkRepeatDelay: 4.3, tailOffset: 0.4 },
  grande: { breathDelay: 1.35, blinkRepeatDelay: 3.5, tailOffset: 0.6 },
};

function getTailMotion(mood: DogMood, tailOffset: number) {
  switch (mood) {
    case 'excited':
      return {
        animate: { rotate: [-18, 22, -18] },
        transition: {
          duration: 0.34,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'typing':
      return {
        animate: { rotate: [-11, 15, -11] },
        transition: {
          duration: 0.68,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'calm':
      return {
        animate: { rotate: [-4, 7, -4] },
        transition: {
          duration: 2.2,
          repeat: Infinity,
          ease: 'easeInOut' as const,
          delay: tailOffset,
        },
      };
    case 'encourage':
      return {
        animate: { rotate: [-6, 8, -6] },
        transition: {
          duration: 1.7,
          repeat: Infinity,
          ease: 'easeInOut' as const,
          delay: tailOffset,
        },
      };
    case 'idle':
    default:
      return {
        animate: { rotate: [-8, 12, -8] },
        transition: {
          duration: 1.35,
          repeat: Infinity,
          ease: 'easeInOut' as const,
          delay: tailOffset,
        },
      };
  }
}

function getBodyMotion(mood: DogMood, breathDelay: number) {
  switch (mood) {
    case 'excited':
      return {
        animate: {
          y: [0, -5.5, 0, -3, 0],
          scaleY: [1, 1.03, 0.97, 1.015, 1],
        },
        transition: {
          duration: 0.72,
          repeat: Infinity,
          repeatDelay: 0.16,
          ease: 'easeInOut' as const,
        },
      };
    case 'typing':
      return {
        animate: {
          y: [0, -1.2, 0],
          scaleY: [1, 1.014, 1],
        },
        transition: {
          duration: 2.1,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'calm':
      return {
        animate: {
          y: [0, -1, 0],
          scaleY: [1, 1.012, 1],
        },
        transition: {
          duration: 3.4,
          repeat: Infinity,
          ease: 'easeInOut' as const,
          delay: breathDelay,
        },
      };
    case 'encourage':
      return {
        animate: {
          y: [0, -1.1, 0],
          scaleY: [1, 1.012, 1],
        },
        transition: {
          duration: 2.9,
          repeat: Infinity,
          ease: 'easeInOut' as const,
          delay: breathDelay,
        },
      };
    case 'idle':
    default:
      return {
        animate: {
          y: [0, -1.7, 0],
          scaleY: [1, 1.018, 1],
        },
        transition: {
          duration: 2.7,
          repeat: Infinity,
          ease: 'easeInOut' as const,
          delay: breathDelay,
        },
      };
  }
}

function getHeadMotion(mood: DogMood) {
  switch (mood) {
    case 'typing':
      return { rotate: 6, y: -0.5 };
    case 'excited':
      return { rotate: 0, y: -1.6 };
    case 'encourage':
      return { rotate: -4, y: 1.4 };
    case 'calm':
      return { rotate: 0, y: 0.4 };
    case 'idle':
    default:
      return { rotate: 0, y: 0 };
  }
}

function getEarMotion(mood: DogMood, side: 'left' | 'right') {
  const dir = side === 'left' ? -1 : 1;
  switch (mood) {
    case 'excited':
      return { rotate: dir * 13, y: -2.2 };
    case 'typing':
      return side === 'left'
        ? { rotate: -7, y: -1.4 }
        : { rotate: 3, y: -0.4 };
    case 'encourage':
      return { rotate: dir * -9, y: 1.4 };
    case 'calm':
      return { rotate: dir * -3, y: 0.4 };
    case 'idle':
    default:
      return { rotate: 0, y: 0 };
  }
}

export function DogAvatar({
  variant,
  mood = 'idle',
  size = 96,
  layoutId,
  layoutTransition = SPRING_HERO,
  className = '',
  ariaLabel,
}: DogAvatarProps) {
  const palette = COAT_PALETTES[variant];
  const timing = VARIANT_TIMING[variant];
  const tailMotion = getTailMotion(mood, timing.tailOffset);
  const bodyMotion = getBodyMotion(mood, timing.breathDelay);
  const headTarget = getHeadMotion(mood);
  const leftEarTarget = getEarMotion(mood, 'left');
  const rightEarTarget = getEarMotion(mood, 'right');

  const isExcited = mood === 'excited';
  const isCalm = mood === 'calm';
  const isEncourage = mood === 'encourage';

  const headCenterY = variant === 'filhote' ? 50 : variant === 'grande' ? 47 : 48;
  const eyeY = variant === 'filhote' ? 48 : variant === 'grande' ? 45 : 46;
  const leftEyeX = variant === 'grande' ? 47 : 49;
  const rightEyeX = variant === 'grande' ? 73 : 71;

  return (
    <motion.div
      layoutId={layoutId}
      transition={layoutTransition}
      style={{ width: size, height: size }}
      className={`relative inline-flex shrink-0 select-none items-center justify-center overflow-visible ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full overflow-visible"
        role={ariaLabel ? 'img' : undefined}
        aria-label={ariaLabel}
        aria-hidden={ariaLabel ? undefined : true}
      >
        {/* Sombra suave no chão */}
        <motion.ellipse
          cx="60"
          cy="104"
          rx={variant === 'grande' ? 30 : variant === 'pequeno' ? 23 : 26}
          ry="5.2"
          fill={palette.outline}
          animate={
            isExcited
              ? { scaleX: [1, 0.84, 1, 0.9, 1], opacity: [0.13, 0.08, 0.13, 0.1, 0.13] }
              : { scaleX: 1, opacity: 0.12 }
          }
          transition={
            isExcited
              ? { duration: 0.72, repeat: Infinity, repeatDelay: 0.16, ease: 'easeInOut' }
              : { duration: 0.35 }
          }
          style={{ transformOrigin: '60px 104px' }}
        />

        {/* Cauda (ancorada atrás do corpo) */}
        <motion.g
          animate={tailMotion.animate}
          transition={tailMotion.transition}
          style={{
            transformOrigin:
              variant === 'pequeno'
                ? '82px 76px'
                : variant === 'caramelo'
                  ? '84px 82px'
                  : '82px 84px',
          }}
        >
          {variant === 'pequeno' ? (
            /* Rabinho felpudo enrolado para cima (Spitz/Lulu) */
            <path
              d="M 80 78 C 94 74, 102 60, 95 49 C 90 42, 81 46, 82 54 C 83 59, 89 59, 88 65"
              fill={palette.belly}
              stroke={palette.outline}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : variant === 'caramelo' ? (
            /* Rabo longo simpático com pontinha clara */
            <g>
              <path
                d="M 82 83 C 96 77, 104 63, 100 50 C 98 46, 93 48, 93 53 C 93 62, 88 71, 79 77 Z"
                fill={palette.fur}
                stroke={palette.outline}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M 99.8 50.5 C 98 46.5, 93.4 48.2, 93.2 52.8 C 93.1 55.2, 95.8 56.5, 98.4 55.2 C 99.6 54.4, 100.4 52.4, 99.8 50.5 Z"
                fill={palette.belly}
              />
            </g>
          ) : variant === 'grande' ? (
            /* Cauda cheia e gentil (Golden/Labrador) */
            <path
              d="M 83 84 C 96 81, 103 70, 99 61 C 96 56, 90 60, 89 66 C 88 72, 85 76, 80 78 Z"
              fill={palette.furShade}
              stroke={palette.outline}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          ) : (
            /* Rabinho curtinho fofo de filhote */
            <path
              d="M 79 84 C 91 81, 96 73, 92 66 C 90 63, 85 65, 85 69 C 85 74, 82 77, 77 79 Z"
              fill={palette.ear}
              stroke={palette.outline}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          )}
        </motion.g>

        {/* Grupo de respiração / pulo (corpo + cabeça) */}
        <motion.g
          animate={bodyMotion.animate}
          transition={bodyMotion.transition}
          style={{ transformOrigin: '60px 96px' }}
        >
          {/* Corpo */}
          {variant === 'grande' ? (
            /* Corpo robusto estilo Golden/Labrador */
            <g>
              <path
                d="M 33 88 C 33 70, 42 62, 60 62 C 78 62, 87 70, 87 88 C 87 96, 81 101, 72 101 L 48 101 C 39 101, 33 96, 33 88 Z"
                fill={palette.fur}
                stroke={palette.outline}
                strokeWidth="2.2"
              />
              {/* Peitoral robusto */}
              <path
                d="M 45 71 C 48 67, 72 67, 75 71 C 78 78, 74 92, 60 94 C 46 92, 42 78, 45 71 Z"
                fill={palette.belly}
              />
            </g>
          ) : variant === 'pequeno' ? (
            /* Corpo compacto com golinha felpuda (Spitz/Lulu) */
            <g>
              <path
                d="M 39 89 C 39 73, 47 66, 60 66 C 73 66, 81 73, 81 89 C 81 96, 76 100, 68 100 L 52 100 C 44 100, 39 96, 39 89 Z"
                fill={palette.fur}
                stroke={palette.outline}
                strokeWidth="2.2"
              />
              {/* Golinha felpuda */}
              <path
                d="M 41 72 C 39 67, 45 64, 49 66 C 53 63, 67 63, 71 66 C 75 64, 81 67, 79 72 C 80 77, 75 81, 70 80 C 67 84, 53 84, 50 80 C 45 81, 40 77, 41 72 Z"
                fill={palette.belly}
                stroke={palette.outline}
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            </g>
          ) : variant === 'caramelo' ? (
            /* Corpo médio ágil */
            <g>
              <path
                d="M 37 89 C 37 72, 45 65, 60 65 C 75 65, 83 72, 83 89 C 83 96, 78 100, 70 100 L 50 100 C 42 100, 37 96, 37 89 Z"
                fill={palette.fur}
                stroke={palette.outline}
                strokeWidth="2.2"
              />
              <ellipse cx="60" cy="82" rx="12" ry="13" fill={palette.belly} />
            </g>
          ) : (
            /* Corpo compacto fofinho de filhote */
            <g>
              <path
                d="M 40 90 C 40 75, 47 69, 60 69 C 73 69, 80 75, 80 90 C 80 96, 75 100, 68 100 L 52 100 C 45 100, 40 96, 40 90 Z"
                fill={palette.fur}
                stroke={palette.outline}
                strokeWidth="2.2"
              />
              <ellipse cx="60" cy="84" rx="11" ry="11" fill={palette.belly} />
            </g>
          )}

          {/* Coleira suave no tom primário do app */}
          {variant !== 'pequeno' ? (
            <g>
              <path
                d={
                  variant === 'grande'
                    ? 'M 43 66 Q 60 72 77 66'
                    : 'M 46 68 Q 60 73 74 68'
                }
                fill="none"
                stroke={palette.collar}
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <circle
                cx="60"
                cy={variant === 'grande' ? 73 : 74}
                r="3.2"
                fill={palette.collarTag}
                stroke={palette.outline}
                strokeWidth="1.2"
              />
            </g>
          ) : (
            <circle
              cx="60"
              cy="75"
              r="3"
              fill={palette.collarTag}
              stroke={palette.outline}
              strokeWidth="1.2"
            />
          )}

          {/* Patinhas dianteiras */}
          <g>
            <rect
              x={variant === 'grande' ? 42 : 45}
              y="88"
              width={variant === 'grande' ? 12 : 10.5}
              height="14"
              rx="5.2"
              fill={palette.belly}
              stroke={palette.outline}
              strokeWidth="2"
            />
            <rect
              x={variant === 'grande' ? 66 : 64.5}
              y="88"
              width={variant === 'grande' ? 12 : 10.5}
              height="14"
              rx="5.2"
              fill={palette.belly}
              stroke={palette.outline}
              strokeWidth="2"
            />
            {/* Risquinhos sutis dos dedinhos */}
            <path
              d={
                variant === 'grande'
                  ? 'M 46 98 V 101 M 50 98 V 101 M 70 98 V 101 M 74 98 V 101'
                  : 'M 48.5 98.5 V 101 M 52 98.5 V 101 M 68 98.5 V 101 M 71.5 98.5 V 101'
              }
              stroke={palette.outline}
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.6"
            />
          </g>

          {/* Cabeça (inclinação reativa ao mood) */}
          <motion.g
            animate={headTarget}
            transition={SPRING_BOUNCY}
            style={{ transformOrigin: `60px ${headCenterY + 14}px` }}
          >
            {/* Orelha esquerda */}
            <motion.g
              animate={leftEarTarget}
              transition={SPRING_BOUNCY}
              style={{
                transformOrigin:
                  variant === 'pequeno' ? '43px 34px' : '38px 39px',
              }}
            >
              {variant === 'pequeno' ? (
                /* Orelha pontuda Spitz */
                <g>
                  <path
                    d="M 38 40 L 34 17 C 34 14, 38 13, 41 16 L 52 31 Z"
                    fill={palette.ear}
                    stroke={palette.outline}
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 40 36 L 38 22 L 47 31 Z"
                    fill={palette.earInner}
                  />
                </g>
              ) : variant === 'caramelo' ? (
                /* Orelha semi-dobrada caramelo */
                <g>
                  <path
                    d="M 39 36 C 32 23, 25 26, 24 37 C 23 44, 29 49, 34 45 C 37 43, 39 40, 39 36 Z"
                    fill={palette.ear}
                    stroke={palette.outline}
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 34 37 C 30 31, 27 33, 27 38 C 27 41, 30 43, 33 41 Z"
                    fill={palette.earInner}
                    opacity="0.7"
                  />
                </g>
              ) : variant === 'grande' ? (
                /* Orelha caída longa Golden/Labrador */
                <path
                  d="M 35 37 C 25 38, 20 50, 23 62 C 25 69, 34 69, 36 60 C 37 53, 37 44, 35 37 Z"
                  fill={palette.ear}
                  stroke={palette.outline}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              ) : (
                /* Orelhinha caída curta Filhote */
                <path
                  d="M 36 37 C 27 39, 24 49, 27 57 C 29 62, 36 61, 38 54 C 39 48, 38 42, 36 37 Z"
                  fill={palette.ear}
                  stroke={palette.outline}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              )}
            </motion.g>

            {/* Orelha direita */}
            <motion.g
              animate={rightEarTarget}
              transition={SPRING_BOUNCY}
              style={{
                transformOrigin:
                  variant === 'pequeno' ? '77px 34px' : '82px 39px',
              }}
            >
              {variant === 'pequeno' ? (
                <g>
                  <path
                    d="M 82 40 L 86 17 C 86 14, 82 13, 79 16 L 68 31 Z"
                    fill={palette.ear}
                    stroke={palette.outline}
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 80 36 L 82 22 L 73 31 Z"
                    fill={palette.earInner}
                  />
                </g>
              ) : variant === 'caramelo' ? (
                <g>
                  <path
                    d="M 81 36 C 88 23, 95 26, 96 37 C 97 44, 91 49, 86 45 C 83 43, 81 40, 81 36 Z"
                    fill={palette.ear}
                    stroke={palette.outline}
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 86 37 C 90 31, 93 33, 93 38 C 93 41, 90 43, 87 41 Z"
                    fill={palette.earInner}
                    opacity="0.7"
                  />
                </g>
              ) : variant === 'grande' ? (
                <path
                  d="M 85 37 C 95 38, 100 50, 97 62 C 95 69, 86 69, 84 60 C 83 53, 83 44, 85 37 Z"
                  fill={palette.ear}
                  stroke={palette.outline}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              ) : (
                <path
                  d="M 84 37 C 93 39, 96 49, 93 57 C 91 62, 84 61, 82 54 C 81 48, 82 42, 84 37 Z"
                  fill={palette.ear}
                  stroke={palette.outline}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              )}
            </motion.g>

            {/* Formato principal da cabeça por variante */}
            {variant === 'filhote' ? (
              /* Cabeça arredondada maior de filhote */
              <g>
                <ellipse
                  cx="60"
                  cy="48"
                  rx="26.5"
                  ry="23.5"
                  fill={palette.fur}
                  stroke={palette.outline}
                  strokeWidth="2.2"
                />
                {/* Manchinha fofa ao redor do olho esquerdo */}
                <ellipse
                  cx="48.5"
                  cy="47"
                  rx="9.5"
                  ry="8.5"
                  transform="rotate(-12 48.5 47)"
                  fill={palette.patch}
                  opacity="0.88"
                />
                {/* Topetinho delicado */}
                <path
                  d="M 56 25 C 58 21, 62 21, 63 25"
                  fill="none"
                  stroke={palette.outline}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            ) : variant === 'pequeno' ? (
              /* Cabeça fofinha Spitz com bochechas peludinhas */
              <g>
                <path
                  d="M 36 47 C 36 33, 46 26, 60 26 C 74 26, 84 33, 84 47 C 86 56, 78 68, 60 68 C 42 68, 34 56, 36 47 Z"
                  fill={palette.fur}
                  stroke={palette.outline}
                  strokeWidth="2.2"
                />
                {/* Máscara clarinha fofa */}
                <ellipse
                  cx="60"
                  cy="54"
                  rx="16"
                  ry="12"
                  fill={palette.belly}
                  opacity="0.85"
                />
              </g>
            ) : variant === 'caramelo' ? (
              /* Cabeça simpática de caramelo com focinho mais alongado */
              <g>
                <path
                  d="M 37 46 C 37 32, 46 25, 60 25 C 74 25, 83 32, 83 46 C 83 58, 75 68, 60 69 C 45 68, 37 58, 37 46 Z"
                  fill={palette.fur}
                  stroke={palette.outline}
                  strokeWidth="2.2"
                />
                {/* Sobrancelhinhas clarinhas */}
                <ellipse
                  cx="49"
                  cy="38.5"
                  rx="3.4"
                  ry="1.7"
                  transform="rotate(-10 49 38.5)"
                  fill={palette.belly}
                />
                <ellipse
                  cx="71"
                  cy="38.5"
                  rx="3.4"
                  ry="1.7"
                  transform="rotate(10 71 38.5)"
                  fill={palette.belly}
                />
                {/* Focinho levemente alongado em creme */}
                <ellipse
                  cx="60"
                  cy="57.5"
                  rx="12.5"
                  ry="10.5"
                  fill={palette.belly}
                />
              </g>
            ) : (
              /* Cabeça mais larga e amigável (Golden/Labrador) */
              <g>
                <path
                  d="M 33 46 C 33 32, 43 24, 60 24 C 77 24, 87 32, 87 46 C 87 59, 77 68, 60 68 C 43 68, 33 59, 33 46 Z"
                  fill={palette.fur}
                  stroke={palette.outline}
                  strokeWidth="2.2"
                />
                <ellipse
                  cx="60"
                  cy="56"
                  rx="15"
                  ry="10.5"
                  fill={palette.belly}
                  opacity="0.92"
                />
              </g>
            )}

            {/* Bochechas rosadas sutis */}
            <ellipse
              cx={variant === 'grande' ? 41 : 43}
              cy={eyeY + 8}
              rx="4.2"
              ry="2.5"
              fill={palette.cheek}
              opacity={isExcited ? 0.55 : 0.36}
            />
            <ellipse
              cx={variant === 'grande' ? 79 : 77}
              cy={eyeY + 8}
              rx="4.2"
              ry="2.5"
              fill={palette.cheek}
              opacity={isExcited ? 0.55 : 0.36}
            />

            {/* Olhos com piscada periódica dessincronizada */}
            <motion.g
              animate={
                isCalm
                  ? { scaleY: [1, 1, 0.22, 1, 1] }
                  : { scaleY: [1, 1, 0.08, 1, 1] }
              }
              transition={{
                duration: 0.24,
                repeat: Infinity,
                repeatDelay:
                  mood === 'typing'
                    ? 2.6
                    : isCalm
                      ? timing.blinkRepeatDelay + 1.1
                      : timing.blinkRepeatDelay,
                times: [0, 0.25, 0.5, 0.78, 1],
                ease: 'easeInOut',
              }}
              style={{ transformOrigin: `60px ${eyeY}px` }}
            >
              {isCalm ? (
                /* Olhar sereno em arco suave */
                <g>
                  <path
                    d={`M ${leftEyeX - 4} ${eyeY + 0.5} Q ${leftEyeX} ${eyeY - 3.6} ${leftEyeX + 4} ${eyeY + 0.5}`}
                    fill="none"
                    stroke={palette.nose}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M ${rightEyeX - 4} ${eyeY + 0.5} Q ${rightEyeX} ${eyeY - 3.6} ${rightEyeX + 4} ${eyeY + 0.5}`}
                    fill="none"
                    stroke={palette.nose}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </g>
              ) : (
                <g>
                  {/* Olho esquerdo */}
                  <circle
                    cx={leftEyeX}
                    cy={eyeY}
                    r={variant === 'filhote' ? 4.3 : 3.9}
                    fill={palette.nose}
                  />
                  <circle
                    cx={leftEyeX - 1.3}
                    cy={eyeY - 1.4}
                    r="1.35"
                    fill="#FFFFFF"
                  />
                  <circle
                    cx={leftEyeX + 1.2}
                    cy={eyeY + 1.2}
                    r="0.65"
                    fill="#FFFFFF"
                    opacity="0.7"
                  />

                  {/* Olho direito */}
                  <circle
                    cx={rightEyeX}
                    cy={eyeY}
                    r={variant === 'filhote' ? 4.3 : 3.9}
                    fill={palette.nose}
                  />
                  <circle
                    cx={rightEyeX - 1.3}
                    cy={eyeY - 1.4}
                    r="1.35"
                    fill="#FFFFFF"
                  />
                  <circle
                    cx={rightEyeX + 1.2}
                    cy={eyeY + 1.2}
                    r="0.65"
                    fill="#FFFFFF"
                    opacity="0.7"
                  />
                </g>
              )}
            </motion.g>

            {/* Sobrancelhas acolhedoras no mood encourage */}
            {isEncourage ? (
              <g opacity="0.75">
                <path
                  d={`M ${leftEyeX - 4} ${eyeY - 6.5} Q ${leftEyeX} ${eyeY - 8.2} ${leftEyeX + 3.5} ${eyeY - 6}`}
                  fill="none"
                  stroke={palette.outline}
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <path
                  d={`M ${rightEyeX - 3.5} ${eyeY - 6} Q ${rightEyeX} ${eyeY - 8.2} ${rightEyeX + 4} ${eyeY - 6.5}`}
                  fill="none"
                  stroke={palette.outline}
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </g>
            ) : null}

            {/* Focinho + Nariz com brilho sutil */}
            <g>
              <path
                d={
                  variant === 'caramelo'
                    ? 'M 55.2 53.5 C 55.2 50.8, 64.8 50.8, 64.8 53.5 C 64.8 56.2, 62.2 58.2, 60 58.2 C 57.8 58.2, 55.2 56.2, 55.2 53.5 Z'
                    : 'M 55.8 52.5 C 55.8 50.2, 64.2 50.2, 64.2 52.5 C 64.2 54.9, 61.9 56.6, 60 56.6 C 58.1 56.6, 55.8 54.9, 55.8 52.5 Z'
                }
                fill={palette.nose}
              />
              <ellipse
                cx="58.4"
                cy={variant === 'caramelo' ? 52.7 : 51.8}
                rx="1.6"
                ry="0.85"
                fill="#FFFFFF"
                opacity="0.45"
              />

              {/* Boquinha */}
              {isExcited ? (
                <g>
                  <path
                    d="M 60 57.2 V 59.5 M 53.5 59.5 Q 56.8 63 60 59.5 Q 63.2 63 66.5 59.5"
                    fill="none"
                    stroke={palette.outline}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Linguinha alegre */}
                  <path
                    d="M 57.2 60.6 C 57.2 65.5, 62.8 65.5, 62.8 60.6 Z"
                    fill={palette.tongue}
                    stroke={palette.outline}
                    strokeWidth="1.3"
                  />
                </g>
              ) : isEncourage ? (
                <path
                  d="M 60 56.8 V 59.2 M 55.5 60.2 Q 60 62 64.5 60.2"
                  fill="none"
                  stroke={palette.outline}
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M 60 56.8 V 59.3 M 54.5 59.5 Q 57.2 62.2 60 59.3 Q 62.8 62.2 65.5 59.5"
                  fill="none"
                  stroke={palette.outline}
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </g>
          </motion.g>
        </motion.g>
      </svg>
    </motion.div>
  );
}
