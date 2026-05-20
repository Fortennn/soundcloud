import { useEffect, useRef } from 'react';
import { useUiStore } from '@/store/ui';
import { useFrequencyData } from '@/hooks/useFrequencyData';
import { cn } from '@/lib/utils/cn';

interface VisualizerProps {
  className?: string;
  mode?: 'bars' | 'mirror' | 'orbit';
}

/**
 * Real-time GPU-accelerated spectrum visualizer using canvas2d.
 * - `bars`   : classic bottom-anchored bars
 * - `mirror` : mirrored bars + a soft glow halo (default for now-playing bar)
 * - `orbit`  : circular orbit (for fullscreen player center)
 */
export function Visualizer({ className, mode = 'mirror' }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dprRef = useRef(1);
  const accent = useUiStore((s) => s.accentRGB);
  const accentRef = useRef(accent);
  accentRef.current = accent;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      dprRef.current = dpr;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  useFrequencyData((freq) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = dprRef.current;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const { r, g, b } = accentRef.current;

    if (mode === 'orbit') {
      ctx.translate(w / 2, h / 2);
      const samples = 96;
      const step = Math.floor(freq.length / samples);
      const minR = Math.min(w, h) * 0.18;
      const maxR = Math.min(w, h) * 0.45;
      ctx.beginPath();
      for (let i = 0; i < samples; i++) {
        const v = freq[i * step] / 255;
        const angle = (i / samples) * Math.PI * 2;
        const r2 = minR + v * (maxR - minR);
        const x = Math.cos(angle) * r2;
        const y = Math.sin(angle) * r2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      const grad = ctx.createRadialGradient(0, 0, minR * 0.3, 0, 0, maxR * 1.2);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.0)`);
      grad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, 0.55)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.05)`);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
      ctx.lineWidth = 1.4 * dpr;
      ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.9)`;
      ctx.shadowBlur = 30 * dpr;
      ctx.stroke();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      return;
    }

    const bars = mode === 'mirror' ? 64 : 48;
    const step = Math.max(1, Math.floor(freq.length * 0.55 / bars));
    const gap = 2 * dpr;
    const barW = Math.max(1, (w - (bars - 1) * gap) / bars);
    for (let i = 0; i < bars; i++) {
      const v = Math.pow(freq[i * step] / 255, 1.4);
      const bh = v * h * (mode === 'mirror' ? 0.5 : 0.9);
      const x = i * (barW + gap);
      const grad = ctx.createLinearGradient(0, h - bh, 0, h);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.25)`);
      ctx.fillStyle = grad;
      if (mode === 'mirror') {
        ctx.fillRect(x, h / 2 - bh, barW, bh);
        ctx.globalAlpha = 0.4;
        ctx.fillRect(x, h / 2, barW, bh);
        ctx.globalAlpha = 1;
      } else {
        ctx.fillRect(x, h - bh, barW, bh);
      }
    }
  });

  return <canvas ref={canvasRef} className={cn('h-full w-full', className)} />;
}
