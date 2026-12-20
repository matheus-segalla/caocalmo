'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { SPRING_SMOOTH } from './springs';

type TextTag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

interface MaskedTextProps {
  children: ReactNode;
  as?: TextTag;
  delay?: number;
  className?: string;
  wrapperClassName?: string;
}

export function MaskedText({
  children,
  as = 'p',
  delay = 0,
  className = '',
  wrapperClassName = '',
}: MaskedTextProps) {
  const Component = as;

  return (
    <Component className={`overflow-hidden py-[0.06em] -my-[0.06em] ${wrapperClassName}`}>
      <motion.span
        className={`block will-change-transform ${className}`}
        initial={{ y: '85%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        exit={{ y: '-85%', opacity: 0 }}
        transition={{
          ...SPRING_SMOOTH,
          delay,
        }}
      >
        {children}
      </motion.span>
    </Component>
  );
}
