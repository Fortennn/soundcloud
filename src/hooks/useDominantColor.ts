import { useEffect } from 'react';
import { extractDominantColor, FLAME } from '@/lib/utils/color';
import { useUiStore } from '@/store/ui';

/**
 * Side-effect hook that runs dominant-color extraction on a track artwork
 * and writes the result into the UI store so backgrounds, glows, and the
 * gradient lighting can all use a single source of truth.
 */
export function useDominantColor(src: string | null | undefined) {
  const setAccent = useUiStore((s) => s.setAccent);
  useEffect(() => {
    let cancelled = false;
    if (!src) {
      setAccent(FLAME);
      return;
    }
    extractDominantColor(src).then((rgb) => {
      if (!cancelled) setAccent(rgb);
    });
    return () => {
      cancelled = true;
    };
  }, [src, setAccent]);
}
