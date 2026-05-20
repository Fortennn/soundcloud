import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

interface VinylDiscProps {
  artwork?: string | null;
  playing?: boolean;
  size?: number;
  className?: string;
}

export function VinylDisc({ artwork, playing, size = 360, className }: VinylDiscProps) {
  const prefersReduced = useReducedMotion();
  return (
    <div
      className={cn('relative grid place-items-center', className)}
      style={{ width: size, height: size }}
    >
      <motion.div
        animate={{ rotate: playing && !prefersReduced ? 360 : 0 }}
        transition={{ ease: 'linear', duration: 24, repeat: playing && !prefersReduced ? Infinity : 0 }}
        className="relative h-full w-full rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(40,40,40,1)_0%,rgba(10,10,10,1)_60%,rgba(0,0,0,1)_100%)] shadow-[0_30px_120px_-20px_rgba(0,0,0,0.9)]"
      >
        <div className="absolute inset-[10%] rounded-full ring-1 ring-white/5" />
        <div className="absolute inset-[18%] rounded-full ring-1 ring-white/[0.04]" />
        <div className="absolute inset-[26%] rounded-full ring-1 ring-white/[0.03]" />
        <div className="absolute inset-[34%] overflow-hidden rounded-full ring-2 ring-white/10">
          {artwork ? (
            <img
              src={artwork.replace('-large', '-t500x500')}
              alt=""
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-flame-500 to-ink-900" />
          )}
        </div>
        <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink-950 ring-1 ring-white/40" />
      </motion.div>
      <div className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_120px_30px_rgba(255,106,0,0.18)_inset]" />
    </div>
  );
}
