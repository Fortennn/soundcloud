import { AnimatePresence, motion } from 'framer-motion';
import {
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Maximize2,
  Mic2,
  ListMusic,
  Heart,
} from 'lucide-react';
import { useEffect } from 'react';
import { usePlayerStore } from '@/store/player';
import { useUiStore } from '@/store/ui';
import { useDominantColor } from '@/hooks/useDominantColor';
import { cn } from '@/lib/utils/cn';
import { formatTime } from '@/lib/utils/format';
import { Visualizer } from '@/components/fx/Visualizer';
import { Tooltip } from '@/components/primitives/Tooltip';
import { SPRING_SOFT } from '@/lib/utils/easings';
import { desktop } from '@/lib/desktop/bridge';

export function NowPlayingBar() {
  const current = usePlayerStore((s) => s.current);
  const status = usePlayerStore((s) => s.status);
  const position = usePlayerStore((s) => s.position);
  const duration = usePlayerStore((s) => s.duration);
  const volume = usePlayerStore((s) => s.volume);
  const muted = usePlayerStore((s) => s.muted);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const seek = usePlayerStore((s) => s.seek);
  const setVol = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);
  const setFullscreen = usePlayerStore((s) => s.setFullscreen);
  const fullscreen = usePlayerStore((s) => s.fullscreen);
  const setQueueOpen = useUiStore((s) => s.setQueueOpen);
  const toggleLyrics = useUiStore((s) => s.toggleLyrics);

  useDominantColor(current?.artwork_url ?? current?.user?.avatar_url);

  // Wire global media keys + presence
  useEffect(() => {
    const offT = desktop.media.onToggle(togglePlay);
    const offN = desktop.media.onNext(() => void next());
    const offP = desktop.media.onPrevious(() => void prev());
    const offS = desktop.media.onStop(() => usePlayerStore.getState().stop());
    return () => {
      offT();
      offN();
      offP();
      offS();
    };
  }, [togglePlay, next, prev]);

  useEffect(() => {
    if (!current) return;
    desktop.presence.update({
      track: current.title,
      artist: current.user?.username,
      artwork: current.artwork_url,
      status,
      position,
      duration,
    });
  }, [current, status, position, duration]);

  const playing = status === 'playing';
  const progress = duration > 0 ? Math.min(1, position / duration) : 0;

  return (
    <motion.div
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={SPRING_SOFT}
      className="relative z-20 grid grid-cols-[1fr_minmax(280px,_640px)_1fr] items-center gap-4 px-4 py-3 border-t border-white/[0.04] bg-ink-900/70 backdrop-blur-2xl"
      style={{ height: 'var(--sw-nowplaying)' }}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white/[0.04] ring-1 ring-white/5">
          <AnimatePresence mode="popLayout">
            {current?.artwork_url ? (
              <motion.img
                key={current.artwork_url}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.08 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                src={current.artwork_url.replace('-large', '-t300x300')}
                alt={current.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full w-full animate-shimmer bg-[length:200%_100%] bg-gradient-to-r from-white/5 via-white/15 to-white/5"
              />
            )}
          </AnimatePresence>
        </div>
        <div className="min-w-0">
          <div className="truncate text-[13px] font-semibold text-mist-50">
            {current?.title ?? 'No track playing'}
          </div>
          <div className="truncate text-[11px] text-mist-300">{current?.user?.username ?? '—'}</div>
        </div>
        <Tooltip label="Like">
          <button
            disabled={!current}
            className="ml-2 grid h-8 w-8 place-items-center rounded-full text-mist-300 hover:bg-white/5 hover:text-flame-400 disabled:opacity-30"
          >
            <Heart size={14} />
          </button>
        </Tooltip>
      </div>

      <div className="flex min-w-0 flex-col items-center gap-1.5">
        <div className="flex items-center gap-2">
          <Tooltip label="Shuffle">
            <button
              onClick={toggleShuffle}
              className={cn(
                'grid h-8 w-8 place-items-center rounded-full transition-colors',
                shuffle ? 'text-flame-400' : 'text-mist-300 hover:text-mist-50',
              )}
            >
              <Shuffle size={14} />
            </button>
          </Tooltip>
          <Tooltip label="Previous">
            <button
              onClick={() => void prev()}
              className="grid h-9 w-9 place-items-center rounded-full text-mist-100 hover:bg-white/5 hover:text-mist-50"
            >
              <SkipBack size={16} />
            </button>
          </Tooltip>
          <motion.button
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            onClick={togglePlay}
            disabled={!current}
            className="relative grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-flame-400 to-flame-600 text-ink-950 shadow-[0_10px_40px_-10px_rgba(255,106,0,0.7)] disabled:opacity-40"
            aria-label={playing ? 'Pause' : 'Play'}
          >
            <AnimatePresence mode="wait" initial={false}>
              {playing ? (
                <motion.span
                  key="pause"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                >
                  <Pause size={18} />
                </motion.span>
              ) : (
                <motion.span
                  key="play"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                >
                  <Play size={18} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
          <Tooltip label="Next">
            <button
              onClick={() => void next()}
              className="grid h-9 w-9 place-items-center rounded-full text-mist-100 hover:bg-white/5 hover:text-mist-50"
            >
              <SkipForward size={16} />
            </button>
          </Tooltip>
          <Tooltip label={`Repeat: ${repeat}`}>
            <button
              onClick={cycleRepeat}
              className={cn(
                'grid h-8 w-8 place-items-center rounded-full transition-colors',
                repeat !== 'off' ? 'text-flame-400' : 'text-mist-300 hover:text-mist-50',
              )}
            >
              {repeat === 'one' ? <Repeat1 size={14} /> : <Repeat size={14} />}
            </button>
          </Tooltip>
        </div>
        <div className="flex w-full items-center gap-2 text-[10px] tabular-nums text-mist-400">
          <span className="w-10 text-right">{formatTime(position)}</span>
          <Scrubber progress={progress} onSeek={(p) => seek(p * (duration || 0))} />
          <span className="w-10">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="flex items-center justify-end gap-1">
        <div className="hidden h-9 w-40 overflow-hidden rounded-md md:block">
          <Visualizer mode="mirror" />
        </div>
        <Tooltip label="Lyrics">
          <button
            onClick={toggleLyrics}
            className="grid h-8 w-8 place-items-center rounded-full text-mist-300 hover:bg-white/5 hover:text-mist-50"
          >
            <Mic2 size={14} />
          </button>
        </Tooltip>
        <Tooltip label="Queue">
          <button
            onClick={() => setQueueOpen(true)}
            className="grid h-8 w-8 place-items-center rounded-full text-mist-300 hover:bg-white/5 hover:text-mist-50"
          >
            <ListMusic size={14} />
          </button>
        </Tooltip>
        <Tooltip label="Mute">
          <button
            onClick={toggleMute}
            className="grid h-8 w-8 place-items-center rounded-full text-mist-300 hover:bg-white/5 hover:text-mist-50"
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
        </Tooltip>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={muted ? 0 : volume}
          onChange={(e) => setVol(Number(e.target.value))}
          className="h-1 w-24 cursor-pointer appearance-none rounded-full bg-white/10 accent-flame-500"
        />
        <Tooltip label={fullscreen ? 'Exit fullscreen' : 'Fullscreen player'}>
          <button
            onClick={() => setFullscreen(!fullscreen)}
            className="grid h-8 w-8 place-items-center rounded-full text-mist-300 hover:bg-white/5 hover:text-mist-50"
          >
            <Maximize2 size={14} />
          </button>
        </Tooltip>
      </div>
    </motion.div>
  );
}

function Scrubber({ progress, onSeek }: { progress: number; onSeek: (p: number) => void }) {
  return (
    <div
      role="slider"
      aria-valuenow={Math.round(progress * 100)}
      className="group relative h-1 flex-1 cursor-pointer rounded-full bg-white/10"
      onClick={(e) => {
        const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        onSeek(Math.max(0, Math.min(1, x)));
      }}
    >
      <div
        className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-flame-500 via-flame-400 to-flame-300 shadow-[0_0_18px_rgba(255,106,0,0.6)]"
        style={{ width: `${progress * 100}%` }}
      />
      <div
        className="absolute -top-1 h-3 w-3 -translate-x-1/2 rounded-full bg-mist-50 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{ left: `${progress * 100}%` }}
      />
    </div>
  );
}
