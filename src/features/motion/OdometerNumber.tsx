'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SPRING_SNAPPY } from './springs';

interface OdometerNumberProps {
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  suffixClassName?: string;
}

export function OdometerNumber({
  value,
  suffix,
  prefix,
  className = '',
  suffixClassName = '',
}: OdometerNumberProps) {
  const prevValueRef = useRef<number>(value);
  const direction = value >= prevValueRef.current ? 1 : -1;

  useEffect(() => {
    prevValueRef.current = value;
  }, [value]);

  const chars = String(Math.max(0, Math.round(value))).split('');

  return (
    <span
      className={`inline-flex items-baseline tabular-nums leading-none ${className}`}
      aria-label={`${prefix ?? ''}${value}${suffix ?? ''}`}
    >
      {prefix ? <span className="select-none">{prefix}</span> : null}

      <span className="inline-flex items-baseline" aria-hidden="true">
        {chars.map((char, index) => {
          const placeFromRight = chars.length - 1 - index;
          return (
            <span
              key={`slot-${placeFromRight}`}
              className="relative inline-flex h-[1.12em] w-[0.64em] items-center justify-center overflow-hidden"
            >
              <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                <motion.span
                  key={`${placeFromRight}-${char}`}
                  custom={direction}
                  initial={{
                    y: direction > 0 ? '95%' : '-95%',
                    opacity: 0,
                  }}
                  animate={{
                    y: '0%',
                    opacity: 1,
                  }}
                  exit={{
                    y: direction > 0 ? '-95%' : '95%',
                    opacity: 0,
                  }}
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 flex items-center justify-center will-change-transform"
                >
                  {char}
                </motion.span>
              </AnimatePresence>
            </span>
          );
        })}
      </span>

      {suffix ? (
        <span className={`ml-[0.06em] select-none ${suffixClassName}`}>
          {suffix}
        </span>
      ) : null}
    </span>
  );
}
