import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Titlebar } from './Titlebar';
import { usePlayerStore } from '@/store/player';
import { formatTime } from '@/lib/utils/format';
import { Visualizer } from '@/components/fx/Visualizer';
import { useDominantColor } from '@/hooks/useDominantColor';

export function MiniPlayer() {
  const current = usePlayerStore((s) => s.current);
  const status = usePlayerStore((s) => s.status);
  const position = usePlayerStore((s) => s.position);
  const duration = usePlayerStore((s) => s.duration);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);

  useDominantColor(current?.artwork_url);

  const playing = status === 'playing';
  const progress = duration ? position / duration : 0;

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-ink-950">
      <Titlebar mode="mini" />
      <div className="relative flex flex-1 items-center gap-3 px-3">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/10">
          <AnimatePresence mode="popLayout">
            {current?.artwork_url && (
              <motion.img
                key={current.artwork_url}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                src={current.artwork_url.replace('-large', '-t300x300')}
                className="h-full w-full object-cover"
                alt=""
              />
            )}
          </AnimatePresence>
          <div className="absolute inset-0 mix-blend-overlay">
            <Visualizer mode="orbit" />
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="truncate text-sm font-semibold text-mist-50">
            {current?.title ?? 'Nothing playing'}
          </div>
          <div className="truncate text-[11px] text-mist-300">
            {current?.user?.username ?? '—'}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[10px] tabular-nums text-mist-400">
            <span>{formatTime(position)}</span>
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-flame-500 to-flame-300"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <span>{formatTime(duration)}</span>
          </div>
          <div className="mt-1 flex items-center gap-1">
            <button
              onClick={() => void prev()}
              className="grid h-7 w-7 place-items-center rounded-full text-mist-200 hover:bg-white/5 hover:text-mist-50"
            >
              <SkipBack size={14} />
            </button>
            <button
              onClick={togglePlay}
              className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-flame-400 to-flame-600 text-ink-950"
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button
              onClick={() => void next()}
              className="grid h-7 w-7 place-items-center rounded-full text-mist-200 hover:bg-white/5 hover:text-mist-50"
            >
              <SkipForward size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
