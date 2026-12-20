'use client';

import { motion, type Transition } from 'framer-motion';
import { SPRING_HERO } from './springs';

interface BrandMarkProps {
  size?: number;
  variant?: 'on-primary' | 'on-surface';
  layoutId?: string;
  layoutTransition?: Transition;
  className?: string;
}

export function BrandMark({
  size = 32,
  variant = 'on-surface',
  layoutId,
  layoutTransition = SPRING_HERO,
  className = '',
}: BrandMarkProps) {
  const isOnPrimary = variant === 'on-primary';

  return (
    <motion.div
      layoutId={layoutId}
      transition={layoutTransition}
      style={{ width: size, height: size }}
      className={`relative inline-flex shrink-0 select-none items-center justify-center rounded-[28%] ${
        isOnPrimary
          ? 'bg-surface text-primary shadow-md'
          : 'bg-primary text-surface shadow-xs'
      } ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 48 48"
        className="h-[68%] w-[68%] overflow-visible"
        fill="none"
      >
        {/* Pata minimalista + coração sutil no coxim central */}
        <ellipse
          cx="14.5"
          cy="19"
          rx="3.7"
          ry="4.8"
          transform="rotate(-18 14.5 19)"
          fill="currentColor"
        />
        <ellipse
          cx="21"
          cy="13.5"
          rx="3.6"
          ry="4.9"
          transform="rotate(-6 21 13.5)"
          fill="currentColor"
        />
        <ellipse
          cx="28.5"
          cy="13.5"
          rx="3.6"
          ry="4.9"
          transform="rotate(6 28.5 13.5)"
          fill="currentColor"
        />
        <ellipse
          cx="34.5"
          cy="19"
          rx="3.7"
          ry="4.8"
          transform="rotate(18 34.5 19)"
          fill="currentColor"
        />
        <path
          d="M 24 21.5 C 18.2 21.5, 14.2 26, 14.8 31 C 15.3 35.1, 18.7 37, 22 36.2 C 23.3 35.9, 24.7 35.9, 26 36.2 C 29.3 37, 32.7 35.1, 33.2 31 C 33.8 26, 29.8 21.5, 24 21.5 Z"
          fill="currentColor"
        />
      </svg>
    </motion.div>
  );
}
