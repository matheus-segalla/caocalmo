'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, PawPrint } from 'lucide-react';
import { MaskedText } from './MaskedText';
import { OdometerNumber } from './OdometerNumber';
import {
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  type PainOption,
} from './springs';

interface ActTwoDiagnosticProps {
  dogName: string;
  pain: PainOption;
  initialTargetSeconds: number;
  onStartTraining: () => void;
}

const CURVE_PATH =
  'M 24 102 C 72 100, 96 82, 136 70 C 176 58, 212 30, 256 26';
const AREA_PATH = `${CURVE_PATH} L 256 122 L 24 122 Z`;

const MILESTONES = [
  { id: 'd1', label: 'Dia 1', x: 24, y: 102, delay: 0.14 },
  { id: 'd3', label: 'Dia 3', x: 136, y: 70, delay: 0.64 },
  { id: 'd7', label: 'Dia 7', x: 256, y: 26, delay: 1.18 },
] as const;

export function ActTwoDiagnostic({
  dogName,
  pain,
  initialTargetSeconds,
  onStartTraining,
}: ActTwoDiagnosticProps) {
  const [displaySeconds, setDisplaySeconds] = useState(0);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDisplaySeconds(initialTargetSeconds);
    }, 220);
    return () => window.clearTimeout(id);
  }, [initialTargetSeconds]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={SPRING_SMOOTH}
      className="flex flex-col"
    >
      {/* Cabeçalho com continuidade do avatar */}
      <div className="mb-4 flex items-center gap-3">
        <motion.div
          layoutId="living-card-avatar"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/15 bg-primary-soft text-primary"
          transition={SPRING_SMOOTH}
        >
          <PawPrint className="h-4 w-4" strokeWidth={2.2} />
        </motion.div>

        <div className="min-w-0 flex-1">
          <MaskedText
            as="span"
            delay={0.03}
            className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary"
          >
            {pain.shortTag}
          </MaskedText>
          <MaskedText
            as="h2"
            delay={0.08}
            className="truncate text-[17px] font-bold leading-snug tracking-tight text-text-main"
          >
            {`Curva de evolução · 7 dias de ${dogName}`}
          </MaskedText>
        </div>
      </div>

      {/* Gráfico SVG customizado com curva Bézier animada via pathLength */}
      <div className="mb-4 rounded-2xl border border-border-subtle bg-off-white/75 px-3 pt-4 pb-2.5">
        <svg
          viewBox="0 0 280 144"
          className="h-[144px] w-full overflow-visible"
          role="img"
          aria-label={`Curva ilustrativa de evolução em 7 dias para ${dogName}`}
        >
          <defs>
            <linearGradient
              id="caocalmo-evolution-fill"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="var(--token-primary)"
                stopOpacity="1"
              />
              <stop
                offset="100%"
                stopColor="var(--token-primary)"
                stopOpacity="0"
              />
            </linearGradient>
          </defs>

          {/* Grade sutil horizontal */}
          {[32, 70, 108].map((yPos) => (
            <line
              key={yPos}
              x1="16"
              y1={yPos}
              x2="264"
              y2={yPos}
              stroke="var(--token-border-subtle)"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
          ))}

          {/* Área preenchida com gradiente sutil entrando atrás da linha */}
          <motion.path
            d={AREA_PATH}
            fill="url(#caocalmo-evolution-fill)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.18 }}
            transition={{ duration: 0.9, delay: 0.35, ease: 'easeOut' }}
          />

          {/* Linha principal desenhada ao vivo via pathLength */}
          <motion.path
            d={CURVE_PATH}
            fill="none"
            stroke="var(--token-primary)"
            strokeWidth="3.2"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.4 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.25 },
            }}
          />

          {/* 3 pontos-marco sincronizados com o cruzamento da curva */}
          {MILESTONES.map((point) => (
            <g key={point.id}>
              <motion.circle
                cx={point.x}
                cy={point.y}
                r="9"
                fill="var(--token-primary)"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.14 }}
                transition={{
                  ...SPRING_SNAPPY,
                  delay: point.delay,
                }}
                style={{ transformOrigin: `${point.x}px ${point.y}px` }}
              />
              <motion.circle
                cx={point.x}
                cy={point.y}
                r="4.5"
                fill="var(--token-surface)"
                stroke="var(--token-primary)"
                strokeWidth="2.6"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  ...SPRING_SNAPPY,
                  delay: point.delay,
                }}
                style={{ transformOrigin: `${point.x}px ${point.y}px` }}
              />
              <motion.text
                x={point.x}
                y="138"
                textAnchor="middle"
                fill="var(--token-text-muted)"
                fontSize="11"
                fontWeight="600"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  ...SPRING_SMOOTH,
                  delay: point.delay + 0.05,
                }}
              >
                {point.label}
              </motion.text>
            </g>
          ))}
        </svg>

        <p className="mt-1 text-center text-[11px] text-text-muted/85">
          Simulação visual ilustrativa
        </p>
      </div>

      {/* Bloco da meta inicial com OdometerNumber */}
      <div className="mb-5 flex items-center justify-between rounded-2xl border border-primary/15 bg-primary-soft/65 px-4 py-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-primary">
            Meta inicial de treino
          </p>
          <p className="mt-0.5 text-[13px] text-text-muted">
            {pain.subtitle}
          </p>
        </div>
        <div className="pl-3 text-right">
          <OdometerNumber
            value={displaySeconds}
            suffix="s"
            className="text-[28px] font-bold tracking-tight text-primary"
            suffixClassName="text-[16px] font-semibold text-primary/80"
          />
        </div>
      </div>

      {/* CTA para o Ato 3 */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        transition={SPRING_SNAPPY}
        onClick={onStartTraining}
        className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-[15px] font-semibold text-surface shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span>Começar treino</span>
        <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
      </motion.button>
    </motion.div>
  );
}
