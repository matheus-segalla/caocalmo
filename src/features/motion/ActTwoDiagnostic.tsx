'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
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
  { id: 'd1', label: 'Dia 1', x: 24, y: 102, delay: 0.22 },
  { id: 'd3', label: 'Dia 3', x: 136, y: 70, delay: 0.92 },
  { id: 'd7', label: 'Dia 7', x: 256, y: 26, delay: 1.65 },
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
    }, 320);
    return () => window.clearTimeout(id);
  }, [initialTargetSeconds]);

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_SMOOTH}
      className="flex flex-col"
    >
      {/* Título do diagnóstico */}
      <motion.div layout="position" className="mb-3.5">
        <MaskedText
          as="span"
          delay={0.02}
          className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary"
        >
          {pain.shortTag}
        </MaskedText>
        <MaskedText
          as="h2"
          delay={0.07}
          className="break-words text-[17px] font-bold leading-snug tracking-tight text-text-main"
        >
          {`Evolução em 7 dias · ${dogName}`}
        </MaskedText>
      </motion.div>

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
            transition={{ duration: 1.25, delay: 0.35, ease: 'easeOut' }}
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
              pathLength: { duration: 1.75, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.35 },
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
      <motion.div
        layout="position"
        className="mb-5 flex items-center justify-between rounded-2xl border border-primary/15 bg-primary-soft/65 px-4 py-3"
      >
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-primary">
            Meta inicial de treino
          </p>
          <p className="mt-0.5 text-[13px] text-text-muted">
            {pain.subtitle}
          </p>
        </div>
        <div className="shrink-0 pl-3 text-right">
          <OdometerNumber
            value={displaySeconds}
            suffix="s"
            className="text-[28px] font-bold tracking-tight text-primary"
            suffixClassName="text-[16px] font-semibold text-primary/80"
          />
        </div>
      </motion.div>

      {/* CTA para o Timer */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.975 }}
        transition={SPRING_SMOOTH}
        onClick={onStartTraining}
        className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-[15px] font-semibold text-surface shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span>Começar treino</span>
        <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
      </motion.button>
    </motion.div>
  );
}
