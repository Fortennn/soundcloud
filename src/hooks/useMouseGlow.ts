import { useEffect, useRef } from 'react';

/**
 * Attaches a mouse-follow CSS variable (`--mx`, `--my`) to a container.
 * Used by glass cards, buttons, and ambient panels to render a soft glow
 * that tracks the cursor (à la Linear / Vercel).
 */
export function useMouseGlow<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      el.style.setProperty('--mx', `${x}%`);
      el.style.setProperty('--my', `${y}%`);
    };
    const onLeave = () => {
      el.style.setProperty('--mx', `50%`);
      el.style.setProperty('--my', `50%`);
    };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, []);
  return ref;
}
