'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { DogAvatar } from './DogAvatar';
import { MaskedText } from './MaskedText';
import {
  DOG_PROFILES,
  SPRING_HERO,
  SPRING_SMOOTH,
  type DogVariant,
} from './springs';

interface StepSelectPetProps {
  onSelectVariant: (variant: DogVariant) => void;
}

export function StepSelectPet({ onSelectVariant }: StepSelectPetProps) {
  const [hoveredId, setHoveredId] = useState<DogVariant | null>(null);
  const [pendingId, setPendingId] = useState<DogVariant | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleSelect(variant: DogVariant) {
    if (pendingId !== null) return;
    setPendingId(variant);
    timerRef.current = window.setTimeout(() => {
      onSelectVariant(variant);
    }, 240);
  }

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_SMOOTH}
      className="flex flex-col items-center text-center"
    >
      <motion.div layout="position" className="mb-5 flex flex-col items-center">
        <MaskedText
          as="h1"
          delay={0.02}
          className="text-[22px] font-bold leading-tight tracking-tight text-text-main"
          wrapperClassName="mb-1.5"
        >
          Quem vai treinar com você?
        </MaskedText>
        <MaskedText
          as="p"
          delay={0.08}
          className="text-[14px] leading-snug text-text-muted"
        >
          Toque no perfil mais parecido
        </MaskedText>
      </motion.div>

      {/* Grade 2x2 tátil */}
      <div className="grid w-full grid-cols-2 gap-3">
        {DOG_PROFILES.map((profile, index) => {
          const isPending = pendingId === profile.id;
          const isOtherDimmed = pendingId !== null && !isPending;
          const isHovered = hoveredId === profile.id;

          return (
            <motion.button
              key={profile.id}
              type="button"
              onClick={() => handleSelect(profile.id)}
              onMouseEnter={() => setHoveredId(profile.id)}
              onMouseLeave={() =>
                setHoveredId((prev) => (prev === profile.id ? null : prev))
              }
              onFocus={() => setHoveredId(profile.id)}
              onBlur={() =>
                setHoveredId((prev) => (prev === profile.id ? null : prev))
              }
              initial={{ opacity: 0, y: 14, scale: 0.94 }}
              animate={
                isOtherDimmed
                  ? { opacity: 0, scale: 0.86 }
                  : isPending
                    ? { opacity: 1, scale: 0.96 }
                    : { opacity: 1, y: 0, scale: 1 }
              }
              transition={
                isOtherDimmed
                  ? { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                  : { ...SPRING_SMOOTH, delay: pendingId ? 0 : index * 0.075 }
              }
              whileHover={pendingId ? undefined : { y: -2 }}
              whileTap={{ scale: 0.97 }}
              className={`group relative flex min-h-[144px] cursor-pointer flex-col items-center justify-between overflow-visible rounded-[22px] border px-3 pt-3.5 pb-3 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                isPending
                  ? 'border-primary bg-primary-soft/80 shadow-sm'
                  : 'border-border-subtle bg-off-white/80 hover:border-primary/45 hover:bg-primary-soft/45'
              }`}
            >
              <div className="relative flex h-[86px] w-[86px] items-center justify-center overflow-visible">
                <DogAvatar
                  variant={profile.id}
                  mood={isPending || isHovered ? 'excited' : 'idle'}
                  size={86}
                  layoutId={`pet-avatar-${profile.id}`}
                  layoutTransition={SPRING_HERO}
                />
              </div>

              <motion.div layout="position" className="mt-1 flex flex-col">
                <span className="text-[14px] font-bold leading-tight text-text-main">
                  {profile.label}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-text-muted">
                  {profile.caption}
                </span>
              </motion.div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
