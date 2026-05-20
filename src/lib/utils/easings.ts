import { easings, durations } from '@/styles/tokens';

export const SPRING = {
  type: 'spring' as const,
  stiffness: 220,
  damping: 26,
  mass: 0.9,
};

export const SPRING_SOFT = {
  type: 'spring' as const,
  stiffness: 140,
  damping: 22,
  mass: 1.1,
};

export const SPRING_SNAP = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.6,
};

export const EASE_OUT = {
  duration: durations.base,
  ease: easings.spring,
};

export const EASE_CINE = {
  duration: durations.cinematic,
  ease: easings.swoop,
};
