import { useEffect, useRef } from 'react';
import { useUiStore } from '@/store/ui';
import { useFrequencyData } from '@/hooks/useFrequencyData';

/**
 * Cinematic ambient background — multiple blurred radial blobs that drift,
 * pulse to the music, and tint themselves to the dominant accent color of
 * the currently playing artwork.
 */
export function AmbientBackground() {
  const accent = useUiStore((s) => s.accentRGB);
  const ref = useRef<HTMLDivElement>(null);

  useFrequencyData((freq) => {
    if (!ref.current) return;
    // Low/mid/high energy bands → 3 blob scales
    let low = 0,
      mid = 0,
      high = 0;
    const n = freq.length;
    const lowEnd = Math.floor(n * 0.08);
    const midEnd = Math.floor(n * 0.4);
    for (let i = 0; i < n; i++) {
      const v = freq[i];
      if (i < lowEnd) low += v;
      else if (i < midEnd) mid += v;
      else high += v;
    }
    low /= lowEnd * 255 || 1;
    mid /= (midEnd - lowEnd) * 255 || 1;
    high /= (n - midEnd) * 255 || 1;
    ref.current.style.setProperty('--blob-a', String(1 + low * 0.5));
    ref.current.style.setProperty('--blob-b', String(1 + mid * 0.45));
    ref.current.style.setProperty('--blob-c', String(1 + high * 0.5));
  });

  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.setProperty('--accent', `${accent.r},${accent.g},${accent.b}`);
  }, [accent]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{
        ['--blob-a' as any]: '1',
        ['--blob-b' as any]: '1',
        ['--blob-c' as any]: '1',
        ['--accent' as any]: '255,106,0',
      }}
    >
      <div
        className="absolute -left-[20%] top-[-10%] h-[60vw] w-[60vw] rounded-full blur-3xl will-change-transform animate-floaty"
        style={{
          transform: 'scale(var(--blob-a))',
          background:
            'radial-gradient(circle at 30% 30%, rgba(var(--accent),0.30) 0%, rgba(var(--accent),0) 65%)',
          transition: 'transform 0.2s ease-out',
        }}
      />
      <div
        className="absolute right-[-15%] top-[20%] h-[55vw] w-[55vw] rounded-full blur-3xl will-change-transform animate-breathe"
        style={{
          transform: 'scale(var(--blob-b))',
          background:
            'radial-gradient(circle at 60% 50%, rgba(120,80,255,0.18) 0%, rgba(120,80,255,0) 60%)',
          transition: 'transform 0.2s ease-out',
        }}
      />
      <div
        className="absolute left-[20%] bottom-[-20%] h-[60vw] w-[60vw] rounded-full blur-3xl will-change-transform animate-floaty"
        style={{
          animationDelay: '2s',
          transform: 'scale(var(--blob-c))',
          background:
            'radial-gradient(circle at 50% 50%, rgba(var(--accent),0.22) 0%, rgba(var(--accent),0) 60%)',
          transition: 'transform 0.2s ease-out',
        }}
      />
      <div className="absolute inset-0 bg-noise-fine opacity-40 mix-blend-overlay" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/0 via-ink-950/30 to-ink-950" />
    </div>
  );
}
