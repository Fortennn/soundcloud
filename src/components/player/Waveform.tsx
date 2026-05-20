import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/utils/cn';
import { useUiStore } from '@/store/ui';

interface WaveformProps {
  url?: string | null;
  progress?: number; // 0..1
  onSeek?: (p: number) => void;
  className?: string;
  height?: number;
}

/**
 * Animated SoundCloud-style waveform. Renders pre-rendered sample peaks
 * (fetched from the track's `waveform_url`) with a sweeping progress wipe
 * and a hover-preview line.
 */
export function Waveform({ url, progress = 0, onSeek, className, height = 96 }: WaveformProps) {
  const client = useAuthStore((s) => s.client);
  const accent = useUiStore((s) => s.accentRGB);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  const { data: waveform } = useQuery({
    queryKey: ['waveform', url],
    queryFn: () => client!.waveform(url!),
    enabled: !!client && !!url,
    staleTime: Infinity,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !waveform) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = (canvas.width = canvas.clientWidth * dpr);
    const h = (canvas.height = height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const samples = waveform.samples;
    const maxPeak = Math.max(...samples, 1);
    const bars = Math.floor(canvas.clientWidth / 3);
    const step = Math.floor(samples.length / bars);
    const barW = 2 * dpr;
    const gap = 1 * dpr;
    for (let i = 0; i < bars; i++) {
      const v = (samples[i * step] ?? 0) / maxPeak;
      const bh = v * h * 0.95;
      const x = i * (barW + gap);
      const played = i / bars < progress;
      ctx.fillStyle = played
        ? `rgba(${accent.r}, ${accent.g}, ${accent.b}, 0.95)`
        : 'rgba(255,255,255,0.12)';
      ctx.fillRect(x, (h - bh) / 2, barW, bh);
    }
  }, [waveform, progress, accent, height]);

  return (
    <div
      className={cn('relative w-full select-none', className)}
      style={{ height }}
      onMouseLeave={() => setHover(null)}
      onMouseMove={(e) => {
        const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        setHover((e.clientX - rect.left) / rect.width);
      }}
      onClick={(e) => {
        if (!onSeek) return;
        const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        const p = (e.clientX - rect.left) / rect.width;
        onSeek(Math.max(0, Math.min(1, p)));
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      {hover != null && (
        <div
          className="pointer-events-none absolute inset-y-0 w-px bg-mist-50/40"
          style={{ left: `${hover * 100}%` }}
        />
      )}
    </div>
  );
}
