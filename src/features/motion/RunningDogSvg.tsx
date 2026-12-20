'use client';

import { motion } from 'framer-motion';

export type RunningDogMode = 'run' | 'bite' | 'pull' | 'idle';
export type RunningDogFacing = 'right' | 'left';

interface RunningDogSvgProps {
  mode: RunningDogMode;
  facing?: RunningDogFacing;
  size?: number;
  className?: string;
}

/**
 * Mesma paleta suave de pelagem caramelo usada em DogAvatar.tsx
 * para manter identidade visual coerente entre os dois componentes.
 */
const COAT_PALETTE = {
  fur: '#D99452',
  furShade: '#C47D3D',
  belly: '#F5E5CC',
  ear: '#B46F34',
  earInner: '#D99C6B',
  nose: '#382E2A',
  outline: '#543A26',
  cheek: '#E59A8B',
  tongue: '#E28984',
  collar: 'var(--token-primary)',
  collarTag: '#E6B86A',
} as const;

const TRAIL_PUFFS = [
  { id: 'puff-1', cx: 10, cy: 83, r: 3.1, delay: 0 },
  { id: 'puff-2', cx: 19, cy: 85.5, r: 2.3, delay: 0.08 },
  { id: 'puff-3', cx: 28, cy: 82.5, r: 3.5, delay: 0.16 },
  { id: 'puff-4', cx: 36, cy: 85, r: 2.4, delay: 0.24 },
  { id: 'puff-5', cx: 44, cy: 83.5, r: 2.8, delay: 0.32 },
] as const;

function getBodyMotion(mode: RunningDogMode) {
  switch (mode) {
    case 'run':
      return {
        animate: {
          y: [0, -4.8, 0],
          scaleY: [0.97, 1.035, 0.97],
          scaleX: [1.03, 0.975, 1.03],
          rotate: [-1.5, 1.8, -1.5],
        },
        transition: {
          duration: 0.38,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'bite':
      return {
        animate: {
          y: 2.8,
          scaleY: 0.92,
          scaleX: 1.06,
          rotate: 3.5,
        },
        transition: {
          type: 'spring' as const,
          stiffness: 260,
          damping: 22,
        },
      };
    case 'pull':
      return {
        animate: {
          y: [1, -1.8, 1],
          scaleY: [0.96, 1.01, 0.96],
          scaleX: [1.04, 0.99, 1.04],
          rotate: [-7.5, -10, -7.5],
        },
        transition: {
          duration: 0.44,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'idle':
    default:
      return {
        animate: {
          y: [0, -1.4, 0],
          scaleY: [1, 1.015, 1],
          scaleX: [1, 0.99, 1],
          rotate: 0,
        },
        transition: {
          duration: 3.0,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
  }
}

function getLegPairMotion(mode: RunningDogMode, pair: 'a' | 'b') {
  const invert = pair === 'a' ? 1 : -1;

  switch (mode) {
    case 'run':
      return {
        animate: {
          rotate: [invert * 28, invert * -26, invert * 28],
        },
        transition: {
          duration: 0.38,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'bite':
      return {
        animate: {
          rotate: pair === 'a' ? -12 : 14,
        },
        transition: {
          type: 'spring' as const,
          stiffness: 240,
          damping: 24,
        },
      };
    case 'pull':
      return {
        animate: {
          rotate: [invert * 18 - 8, invert * -16 - 8, invert * 18 - 8],
        },
        transition: {
          duration: 0.44,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'idle':
    default:
      return {
        animate: {
          rotate: 0,
        },
        transition: {
          duration: 0.32,
          ease: 'easeOut' as const,
        },
      };
  }
}

function getEarMotion(mode: RunningDogMode) {
  switch (mode) {
    case 'run':
      return {
        animate: {
          rotate: [8, -18, 8],
        },
        transition: {
          duration: 0.38,
          delay: 0.08,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'bite':
      return {
        animate: {
          rotate: -14,
        },
        transition: {
          type: 'spring' as const,
          stiffness: 240,
          damping: 20,
        },
      };
    case 'pull':
      return {
        animate: {
          rotate: [-20, -8, -20],
        },
        transition: {
          duration: 0.44,
          delay: 0.07,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'idle':
    default:
      return {
        animate: {
          rotate: [0, -4, 0],
        },
        transition: {
          duration: 3.0,
          delay: 0.1,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
  }
}

function getTailMotion(mode: RunningDogMode) {
  switch (mode) {
    case 'run':
      return {
        animate: { rotate: [-16, 22, -16] },
        transition: {
          duration: 0.34,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'bite':
      return {
        animate: { rotate: [-10, 14, -10] },
        transition: {
          duration: 0.28,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'pull':
      return {
        animate: { rotate: [-22, 24, -22] },
        transition: {
          duration: 0.32,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    case 'idle':
    default:
      return {
        animate: { rotate: [-8, 12, -8] },
        transition: {
          duration: 1.85,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
  }
}

export function RunningDogSvg({
  mode,
  facing = 'right',
  size = 132,
  className = '',
}: RunningDogSvgProps) {
  const bodyMotion = getBodyMotion(mode);
  const legPairA = getLegPairMotion(mode, 'a');
  const legPairB = getLegPairMotion(mode, 'b');
  const earMotion = getEarMotion(mode);
  const tailMotion = getTailMotion(mode);

  const showTrail = mode === 'run' || mode === 'pull';
  const isFocused = mode === 'bite' || mode === 'pull';
  const height = Math.round((size * 100) / 140);

  return (
    <div
      style={{ width: size, height }}
      className={`relative inline-flex shrink-0 select-none items-center justify-center overflow-visible ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 140 100"
        className="h-full w-full overflow-visible"
        fill="none"
      >
        <motion.g
          animate={{ scaleX: facing === 'left' ? -1 : 1 }}
          transition={{ duration: 0.32, ease: 'easeInOut' }}
          style={{ transformOrigin: '74px 62px' }}
        >
          {/* Trilha sutil de poeirinhas no chão atrás do cão */}
          {showTrail ? (
            <g>
              {TRAIL_PUFFS.map((puff) => (
                <motion.circle
                  key={puff.id}
                  cx={puff.cx}
                  cy={puff.cy}
                  r={puff.r}
                  fill="var(--token-border-subtle)"
                  initial={{ opacity: 0, scale: 0.3, x: 6 }}
                  animate={{
                    opacity: [0, 0.85, 0],
                    scale: [0.35, 1.15, 0.2],
                    x: mode === 'pull' ? [0, 10, 18] : [4, -6, -14],
                    y: [0, -2.5, -4],
                  }}
                  transition={{
                    duration: mode === 'pull' ? 0.82 : 0.72,
                    delay: puff.delay * 1.35,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  style={{ transformOrigin: `${puff.cx}px ${puff.cy}px` }}
                />
              ))}
            </g>
          ) : null}

          {/* Sombra suave no chão sincronizada ao salto */}
          <motion.ellipse
            cx="72"
            cy="88.5"
            rx="29"
            ry="4.2"
            fill={COAT_PALETTE.outline}
            animate={
              mode === 'run'
                ? { scaleX: [1, 0.82, 1], opacity: [0.14, 0.08, 0.14] }
                : mode === 'bite'
                  ? { scaleX: 1.08, opacity: 0.17 }
                  : { scaleX: 1, opacity: 0.14 }
            }
            transition={
              mode === 'run'
                ? { duration: 0.38, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.28 }
            }
            style={{ transformOrigin: '72px 88.5px' }}
          />

          {/* Grupo principal: salto + squash & stretch do corpo e cabeça */}
          <motion.g
            animate={bodyMotion.animate}
            transition={bodyMotion.transition}
            style={{ transformOrigin: '74px 72px' }}
          >
            {/* Rabo curvo alegre */}
            <motion.g
              animate={tailMotion.animate}
              transition={tailMotion.transition}
              style={{ transformOrigin: '43px 54px' }}
            >
              <path
                d="M 43 54 C 31 50, 22 39, 27 31 C 30 27, 35.5 30, 34.5 36.5 C 33.8 42, 37.5 46.5, 45.5 49 Z"
                fill={COAT_PALETTE.fur}
                stroke={COAT_PALETTE.outline}
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <path
                d="M 27.3 31.4 C 29.8 27.4, 35 29.8, 34.4 35.5 C 32.1 36.8, 29 36.1, 27.3 34.1 Z"
                fill={COAT_PALETTE.belly}
              />
            </motion.g>

            {/* Pata traseira distante (Par A - diagonal com dianteira próxima) */}
            <motion.g
              animate={legPairA.animate}
              transition={legPairA.transition}
              style={{ transformOrigin: '50px 66px' }}
            >
              <rect
                x="45"
                y="64"
                width="10"
                height="22"
                rx="5"
                fill={COAT_PALETTE.furShade}
                stroke={COAT_PALETTE.outline}
                strokeWidth="2"
              />
              <rect
                x="46.2"
                y="78.5"
                width="7.6"
                height="6.2"
                rx="3.1"
                fill={COAT_PALETTE.belly}
              />
            </motion.g>

            {/* Pata dianteira distante (Par B - diagonal com traseira próxima) */}
            <motion.g
              animate={legPairB.animate}
              transition={legPairB.transition}
              style={{ transformOrigin: '86px 66px' }}
            >
              <rect
                x="81"
                y="64"
                width="10"
                height="22"
                rx="5"
                fill={COAT_PALETTE.furShade}
                stroke={COAT_PALETTE.outline}
                strokeWidth="2"
              />
              <rect
                x="82.2"
                y="78.5"
                width="7.6"
                height="6.2"
                rx="3.1"
                fill={COAT_PALETTE.belly}
              />
            </motion.g>

            {/* Corpo ovalado compacto */}
            <ellipse
              cx="69"
              cy="59"
              rx="27.5"
              ry="16.5"
              fill={COAT_PALETTE.fur}
              stroke={COAT_PALETTE.outline}
              strokeWidth="2.2"
            />
            {/* Barriguinha clara */}
            <path
              d="M 52 67.5 C 58 73.5, 79 73.5, 86 67 C 81 62.5, 58 62.5, 52 67.5 Z"
              fill={COAT_PALETTE.belly}
            />

            {/* Pata traseira próxima (Par B) */}
            <motion.g
              animate={legPairB.animate}
              transition={legPairB.transition}
              style={{ transformOrigin: '56px 67px' }}
            >
              <rect
                x="50.5"
                y="64.5"
                width="10.5"
                height="22.5"
                rx="5.25"
                fill={COAT_PALETTE.fur}
                stroke={COAT_PALETTE.outline}
                strokeWidth="2.1"
              />
              <rect
                x="51.8"
                y="79.5"
                width="8"
                height="6.2"
                rx="3.1"
                fill={COAT_PALETTE.belly}
              />
            </motion.g>

            {/* Pata dianteira próxima (Par A) */}
            <motion.g
              animate={legPairA.animate}
              transition={legPairA.transition}
              style={{ transformOrigin: '91px 67px' }}
            >
              <rect
                x="85.5"
                y="64.5"
                width="10.5"
                height="22.5"
                rx="5.25"
                fill={COAT_PALETTE.fur}
                stroke={COAT_PALETTE.outline}
                strokeWidth="2.1"
              />
              <rect
                x="86.8"
                y="79.5"
                width="8"
                height="6.2"
                rx="3.1"
                fill={COAT_PALETTE.belly}
              />
            </motion.g>

            {/* Coleirinha com cor primária do tema + medalhinha */}
            <path
              d="M 84 49 Q 93 55 98 61.5"
              fill="none"
              stroke={COAT_PALETTE.collar}
              strokeWidth="4.6"
              strokeLinecap="round"
            />
            <circle
              cx="96.5"
              cy="63"
              r="3.2"
              fill={COAT_PALETTE.collarTag}
              stroke={COAT_PALETTE.outline}
              strokeWidth="1.2"
            />

            {/* Cabeça arredondada em perfil */}
            <g>
              {/* Forma principal cabeça + focinho compacto */}
              <path
                d="M 84 39 C 84 26.5, 93.5 20.5, 105.5 21.5 C 115 22.3, 120.5 28.5, 121.2 35.5 L 125.5 36.8 C 129.5 38, 130.2 44.2, 125.8 47.4 C 122.4 49.8, 117.5 50.6, 112.5 51 C 107.5 54.8, 97.5 55.2, 91.5 51.5 C 86.2 48.2, 84 44, 84 39 Z"
                fill={COAT_PALETTE.fur}
                stroke={COAT_PALETTE.outline}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />

              {/* Focinho clarinho */}
              <path
                d="M 111 38.5 C 114 36.2, 121.5 36.2, 125.2 37.8 C 128.4 39.2, 128.5 44, 125 46.5 C 121.5 48.8, 115 49.2, 110.5 47.8 C 108.5 45.2, 108.8 40.8, 111 38.5 Z"
                fill={COAT_PALETTE.belly}
              />

              {/* Bochechinha rosada */}
              <ellipse
                cx="107.5"
                cy="44.5"
                rx="3.8"
                ry="2.2"
                fill={COAT_PALETTE.cheek}
                opacity="0.52"
              />

              {/* Sobrancelha clarinha expressiva */}
              <ellipse
                cx="108.5"
                cy="29.5"
                rx="3.1"
                ry="1.5"
                transform={
                  isFocused
                    ? 'rotate(12 108.5 29.5)'
                    : 'rotate(-8 108.5 29.5)'
                }
                fill={COAT_PALETTE.belly}
              />

              {/* Olho expressivo */}
              {isFocused ? (
                <path
                  d="M 105 36.5 Q 108.8 33.4 112.2 36.5"
                  fill="none"
                  stroke={COAT_PALETTE.nose}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              ) : (
                <g>
                  <circle cx="108.5" cy="35.5" r="3.1" fill={COAT_PALETTE.nose} />
                  <circle cx="109.6" cy="34.4" r="1.05" fill="#FFFFFF" />
                </g>
              )}

              {/* Narizinho na ponta do focinho */}
              <ellipse
                cx="126.2"
                cy="39.5"
                rx="3.4"
                ry="2.6"
                fill={COAT_PALETTE.nose}
              />
              <ellipse
                cx="125.6"
                cy="38.5"
                rx="1.1"
                ry="0.65"
                fill="#FFFFFF"
                opacity="0.45"
              />

              {/* Boquinha: alegre correndo / firme segurando a fitinha */}
              {mode === 'run' ? (
                <g>
                  <path
                    d="M 116 45.5 Q 120 48.2 123.5 45.5"
                    fill="none"
                    stroke={COAT_PALETTE.outline}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 118.2 46.8 C 118.2 50.8, 122.4 50.8, 122.4 46.8 Z"
                    fill={COAT_PALETTE.tongue}
                    stroke={COAT_PALETTE.outline}
                    strokeWidth="1.2"
                  />
                </g>
              ) : (
                <path
                  d="M 116.5 46 Q 121 47.2 124.8 45.2"
                  fill="none"
                  stroke={COAT_PALETTE.outline}
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              )}

              {/* Orelha caída dobrável (balança atrasada acompanhando o salto) */}
              <motion.g
                animate={earMotion.animate}
                transition={earMotion.transition}
                style={{ transformOrigin: '94px 31px' }}
              >
                <path
                  d="M 96 29 C 89.5 29.5, 84 36.5, 85 45.5 C 85.8 51.5, 92.5 52, 95.8 46.2 C 98.2 41.8, 98.5 34.5, 96 29 Z"
                  fill={COAT_PALETTE.ear}
                  stroke={COAT_PALETTE.outline}
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                <path
                  d="M 93.5 34.5 C 90 36, 88.2 40.5, 89 44.5 C 89.6 47.2, 92.6 47, 94 43.8 C 95 41.2, 95 37.5, 93.5 34.5 Z"
                  fill={COAT_PALETTE.earInner}
                  opacity="0.55"
                />
              </motion.g>
            </g>
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
}
