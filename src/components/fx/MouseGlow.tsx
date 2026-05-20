import { useEffect, useRef } from 'react';

/** Fullscreen mouse-follow soft glow overlay. */
export function MouseGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const current = { ...target };
    let raf = 0;
    const onMove = (e: MouseEvent) => {
      target = { x: e.clientX, y: e.clientY };
    };
    const tick = () => {
      current.x += (target.x - current.x) * 0.08;
      current.y += (target.y - current.y) * 0.08;
      el.style.setProperty('--gx', `${current.x}px`);
      el.style.setProperty('--gy', `${current.y}px`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener('mousemove', onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1] mix-blend-screen"
      style={{
        background:
          'radial-gradient(400px 320px at var(--gx,50%) var(--gy,50%), rgba(255,106,0,0.10), transparent 60%)',
      }}
    />
  );
}
