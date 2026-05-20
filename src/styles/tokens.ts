/**
 * Centralised design tokens.
 *
 * These mirror the values in `tailwind.config.ts` so they can be consumed by
 * components that need runtime access to colors, durations, or easings.
 */

export const colors = {
  ink: {
    950: '#06070b',
    900: '#0a0c12',
    850: '#0d1018',
    800: '#11141d',
    700: '#161a25',
    600: '#1d2230',
    500: '#262c3d',
  },
  flame: {
    400: '#ff8730',
    500: '#ff6a00',
    600: '#e85800',
  },
  mist: {
    50: 'rgba(255,255,255,0.92)',
    200: 'rgba(255,255,255,0.6)',
    400: 'rgba(255,255,255,0.28)',
    700: 'rgba(255,255,255,0.06)',
  },
} as const;

export const easings = {
  spring: [0.22, 1, 0.36, 1] as [number, number, number, number],
  snappy: [0.6, 0.05, 0.1, 1] as [number, number, number, number],
  swoop: [0.83, 0, 0.17, 1] as [number, number, number, number],
  drift: [0.4, 0.0, 0.2, 1] as [number, number, number, number],
} as const;

export const durations = {
  micro: 0.12,
  fast: 0.22,
  base: 0.36,
  cinematic: 0.72,
  glacial: 1.6,
} as const;

export type ColorToken = keyof typeof colors;
export type EasingToken = keyof typeof easings;
export type DurationToken = keyof typeof durations;
