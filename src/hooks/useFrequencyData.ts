import { useEffect, useRef } from 'react';
import { getEngine } from '@/lib/audio/engine';

/**
 * Subscribe to the WebAudio analyser's frequency + time-domain arrays at
 * animation-frame cadence. The callback receives the raw Uint8Arrays so the
 * consumer can draw to canvas / update shader uniforms without triggering
 * React renders.
 */
export function useFrequencyData(
  draw: (freq: Uint8Array, time: Uint8Array, now: number) => void,
  enabled = true,
) {
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    if (!enabled) return;
    const engine = getEngine();
    let raf = 0;
    let running = true;
    const tick = (now: number) => {
      if (!running) return;
      drawRef.current(engine.getFrequencyData(), engine.getTimeDomainData(), now);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
    };
  }, [enabled]);
}
