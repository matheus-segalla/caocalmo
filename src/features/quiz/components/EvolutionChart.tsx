import { Card } from '@/components/ui';
import type { EvolutionMilestone } from '../types';

export interface EvolutionChartProps {
  dogName: string;
  milestones: readonly EvolutionMilestone[];
}

export function EvolutionChart({ dogName, milestones }: EvolutionChartProps) {
  const width = 320;
  const height = 148;
  const padX = 36;
  const topY = 24;
  const bottomY = 114;
  const usableHeight = bottomY - topY;

  const points = milestones.map((milestone, index) => {
    const x =
      milestones.length <= 1
        ? width / 2
        : padX + (index * (width - padX * 2)) / (milestones.length - 1);
    const clampedScore = Math.min(100, Math.max(0, milestone.score));
    const y = bottomY - (clampedScore / 100) * usableHeight;
    return { ...milestone, x, y };
  });

  const first = points[0];
  const mid = points[1];
  const last = points[points.length - 1];

  const linePath =
    first && mid && last
      ? `M ${first.x} ${first.y} C ${first.x + 48} ${first.y}, ${mid.x - 42} ${mid.y}, ${mid.x} ${mid.y} S ${last.x - 44} ${last.y}, ${last.x} ${last.y}`
      : points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  const areaPath =
    first && last
      ? `${linePath} L ${last.x} ${bottomY} L ${first.x} ${bottomY} Z`
      : '';

  return (
    <Card className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          Evolução esperada na rotina
        </p>
        <h2 className="text-base font-bold text-text-main">
          Curva de calma e previsibilidade de {dogName}
        </h2>
      </div>

      <div className="rounded-xl bg-off-white p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Gráfico de evolução esperada de ${dogName} do Dia 1 ao Dia 7`}
        >
          <defs>
            <linearGradient id="evolutionFill" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--token-primary)"
                stopOpacity="0.22"
              />
              <stop
                offset="100%"
                stopColor="var(--token-primary)"
                stopOpacity="0.02"
              />
            </linearGradient>
          </defs>

          {/* Linhas guia horizontais */}
          {[0.25, 0.5, 0.75, 1].map((step) => {
            const y = bottomY - step * usableHeight;
            return (
              <line
                key={step}
                x1={16}
                y1={y}
                x2={width - 16}
                y2={y}
                stroke="var(--token-border-subtle)"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            );
          })}

          {/* Eixo base */}
          <line
            x1={16}
            y1={bottomY}
            x2={width - 16}
            y2={bottomY}
            stroke="var(--token-border-subtle)"
            strokeWidth="1.5"
          />

          {/* Área preenchida */}
          {areaPath ? <path d={areaPath} fill="url(#evolutionFill)" /> : null}

          {/* Curva principal */}
          <path
            d={linePath}
            fill="none"
            stroke="var(--token-primary)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Pontos Dia 1, Dia 3, Dia 7 */}
          {points.map((point, index) => {
            const isFinal = index === points.length - 1;
            return (
              <g key={point.day}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isFinal ? 7 : 5.5}
                  fill="var(--token-surface)"
                  stroke="var(--token-primary)"
                  strokeWidth={isFinal ? 3.5 : 2.5}
                />
                <text
                  x={point.x}
                  y={bottomY + 20}
                  textAnchor="middle"
                  fill="var(--token-text-main)"
                  fontSize="11"
                  fontWeight="700"
                >
                  {point.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <ol className="space-y-2.5">
        {milestones.map((milestone) => (
          <li
            key={milestone.day}
            className="flex items-start gap-3 rounded-xl border border-border-subtle bg-off-white px-3 py-2.5"
          >
            <span className="mt-0.5 inline-flex shrink-0 rounded-lg bg-primary-soft px-2 py-0.5 text-xs font-bold text-primary">
              {milestone.day}
            </span>
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-text-main">
                {milestone.title}
              </p>
              <p className="text-xs leading-relaxed text-text-muted">
                {milestone.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
