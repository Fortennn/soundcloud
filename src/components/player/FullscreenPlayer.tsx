import { AnimatePresence, motion } from 'framer-motion';
import { X, SkipBack, SkipForward, Play, Pause, Heart, Repeat, Repeat1, Shuffle, ListMusic, Mic2 } from 'lucide-react';
import { usePlayerStore } from '@/store/player';
import { useUiStore } from '@/store/ui';
import { Visualizer } from '@/components/fx/Visualizer';
import { ShaderCanvas } from '@/components/fx/ShaderCanvas';
import { VinylDisc } from './VinylDisc';
import { Waveform } from './Waveform';
import { formatTime } from '@/lib/utils/format';
import { useEffect, useState } from 'react';
import { useTrackComments } from '@/hooks/useSoundCloud';
import { cn } from '@/lib/utils/cn';

export function FullscreenPlayer() {
  const fullscreen = usePlayerStore((s) => s.fullscreen);
  const setFs = usePlayerStore((s) => s.setFullscreen);
  const current = usePlayerStore((s) => s.current);
  const status = usePlayerStore((s) => s.status);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const position = usePlayerStore((s) => s.position);
  const duration = usePlayerStore((s) => s.duration);
  const seek = usePlayerStore((s) => s.seek);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);
  const setQueueOpen = useUiStore((s) => s.setQueueOpen);
  const lyricsMode = useUiStore((s) => s.lyricsMode);
  const toggleLyrics = useUiStore((s) => s.toggleLyrics);

  const [activeView, setActiveView] = useState<'cover' | 'vinyl' | 'visualizer'>('cover');

  const playing = status === 'playing';
  const progress = duration > 0 ? position / duration : 0;
  const { data: comments } = useTrackComments(fullscreen ? current?.id : null);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFs(false);
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      }
      if (e.key === 'ArrowRight') void next();
      if (e.key === 'ArrowLeft') void prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen, setFs, togglePlay, next, prev]);

  return (
    <AnimatePresence>
      {fullscreen && (
        <motion.section
          initial={{ opacity: 0, scale: 1.04, filter: 'blur(20px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 1.02, filter: 'blur(20px)' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[60] flex flex-col"
        >
          <ShaderCanvas className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 via-ink-950/40 to-ink-950/80" />

          <header className="draggable relative z-10 flex items-center justify-between px-6 py-4">
            <div className="no-drag flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-mist-300">
              <span>Now Immersive</span>
              <span className="text-flame-400">·</span>
              <span>{shuffle ? 'Shuffle' : 'Sequential'}</span>
              <span className="text-flame-400">·</span>
              <span>{repeat === 'off' ? 'No Repeat' : `Repeat ${repeat}`}</span>
            </div>
            <button
              onClick={() => setFs(false)}
              className="no-drag grid h-9 w-9 place-items-center rounded-full bg-white/5 text-mist-100 hover:bg-white/10"
              aria-label="Exit fullscreen"
            >
              <X size={16} />
            </button>
          </header>

          <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center gap-12 px-12">
            <div className="relative grid w-[420px] place-items-center">
              <ViewSwitcher view={activeView} onChange={setActiveView} />
              <AnimatePresence mode="wait">
                {activeView === 'cover' && (
                  <motion.div
                    key="cover"
                    initial={{ opacity: 0, scale: 0.94, rotateY: -20 }}
                    animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                    exit={{ opacity: 0, scale: 0.94, rotateY: 20 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="relative h-[380px] w-[380px] overflow-hidden rounded-[34px] ring-1 ring-white/10 shadow-[0_60px_120px_-30px_rgba(0,0,0,0.8)]"
                  >
                    {current?.artwork_url ? (
                      <img
                        src={current.artwork_url.replace('-large', '-t500x500')}
                        className="h-full w-full object-cover"
                        alt={current.title}
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-flame-500 to-ink-700" />
                    )}
                  </motion.div>
                )}
                {activeView === 'vinyl' && (
                  <motion.div
                    key="vinyl"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.55 }}
                  >
                    <VinylDisc artwork={current?.artwork_url ?? null} playing={playing} size={380} />
                  </motion.div>
                )}
                {activeView === 'visualizer' && (
                  <motion.div
                    key="viz"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid h-[380px] w-[380px] place-items-center"
                  >
                    <Visualizer mode="orbit" className="h-full w-full" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex max-w-[540px] flex-1 flex-col gap-6">
              <motion.div layout>
                <div className="text-[11px] uppercase tracking-[0.3em] text-flame-400">
                  {current?.genre ?? 'Unknown Genre'}
                </div>
                <h1 className="mt-2 text-balance text-4xl font-semibold leading-[1.05] text-mist-50">
                  {current?.title ?? 'Nothing playing'}
                </h1>
                <p className="mt-3 text-base text-mist-200">{current?.user?.username ?? '—'}</p>
              </motion.div>

              <Waveform
                url={current?.waveform_url ?? undefined}
                progress={progress}
                onSeek={(p) => seek(p * duration)}
                height={84}
              />

              <div className="flex items-center justify-between text-[11px] tabular-nums text-mist-300">
                <span>{formatTime(position)}</span>
                <span>{formatTime(duration)}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FsButton onClick={toggleShuffle} active={shuffle}>
                    <Shuffle size={16} />
                  </FsButton>
                  <FsButton onClick={() => void prev()}>
                    <SkipBack size={18} />
                  </FsButton>
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    onClick={togglePlay}
                    className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-flame-400 to-flame-600 text-ink-950 shadow-[0_20px_80px_-10px_rgba(255,106,0,0.7)]"
                  >
                    {playing ? <Pause size={24} /> : <Play size={24} />}
                  </motion.button>
                  <FsButton onClick={() => void next()}>
                    <SkipForward size={18} />
                  </FsButton>
                  <FsButton onClick={cycleRepeat} active={repeat !== 'off'}>
                    {repeat === 'one' ? <Repeat1 size={16} /> : <Repeat size={16} />}
                  </FsButton>
                </div>
                <div className="flex items-center gap-2">
                  <FsButton onClick={() => {}}>
                    <Heart size={16} />
                  </FsButton>
                  <FsButton onClick={toggleLyrics} active={lyricsMode}>
                    <Mic2 size={16} />
                  </FsButton>
                  <FsButton onClick={() => setQueueOpen(true)}>
                    <ListMusic size={16} />
                  </FsButton>
                </div>
              </div>

              <AnimatePresence>
                {lyricsMode && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 12 }}
                    transition={{ duration: 0.35 }}
                    className="max-h-44 overflow-y-auto rounded-2xl border border-white/10 bg-black/30 p-5 text-pretty text-base leading-relaxed text-mist-100"
                  >
                    {current?.description?.split('\n').slice(0, 8).join('\n') ??
                      'No lyrics or description available. Use a SoundCloud comment overlay below for live commentary.'}
                  </motion.div>
                )}
              </AnimatePresence>

              {comments && comments.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hidden">
                  {comments.slice(0, 6).map((c) => (
                    <span
                      key={c.id}
                      className="shrink-0 max-w-[220px] truncate rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-mist-200"
                      title={c.body}
                    >
                      {c.user?.username ? `${c.user.username}: ` : ''}
                      {c.body}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

function FsButton({
  onClick,
  active,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      className={cn(
        'grid h-11 w-11 place-items-center rounded-full bg-white/[0.04] text-mist-100 hover:bg-white/[0.08]',
        active && 'text-flame-400 ring-1 ring-flame-500/40 bg-flame-500/10',
      )}
    >
      {children}
    </motion.button>
  );
}

function ViewSwitcher({
  view,
  onChange,
}: {
  view: 'cover' | 'vinyl' | 'visualizer';
  onChange: (v: 'cover' | 'vinyl' | 'visualizer') => void;
}) {
  return (
    <div className="absolute -bottom-12 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-white/[0.05] p-1 ring-1 ring-white/10 backdrop-blur-xl">
      {(['cover', 'vinyl', 'visualizer'] as const).map((v) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={cn(
            'relative rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.18em] transition-colors',
            view === v ? 'text-ink-950' : 'text-mist-300 hover:text-mist-50',
          )}
        >
          {view === v && (
            <motion.span
              layoutId="fs-view-pill"
              className="absolute inset-0 -z-10 rounded-full bg-gradient-to-br from-flame-400 to-flame-600"
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            />
          )}
          {v}
        </button>
      ))}
    </div>
  );
}
