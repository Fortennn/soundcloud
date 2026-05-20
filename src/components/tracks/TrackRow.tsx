import { motion } from 'framer-motion';
import { Play, Pause, Heart, MoreHorizontal, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SCTrack } from '@/lib/api/types';
import { formatMs, compactNumber } from '@/lib/utils/format';
import { usePlayerStore } from '@/store/player';
import { cn } from '@/lib/utils/cn';
import { Tooltip } from '@/components/primitives/Tooltip';

interface TrackRowProps {
  track: SCTrack;
  index?: number;
  queue?: SCTrack[];
  density?: 'comfortable' | 'compact';
  showArtwork?: boolean;
}

export function TrackRow({
  track,
  index,
  queue,
  density = 'comfortable',
  showArtwork = true,
}: TrackRowProps) {
  const current = usePlayerStore((s) => s.current);
  const status = usePlayerStore((s) => s.status);
  const play = usePlayerStore((s) => s.play);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const enqueueNext = usePlayerStore((s) => s.enqueueNext);

  const isCurrent = current?.id === track.id;
  const isPlaying = isCurrent && status === 'playing';

  const onClick = () => {
    if (isCurrent) togglePlay();
    else void play(track, queue);
  };

  return (
    <motion.div
      layout
      whileHover={{ x: 2 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={cn(
        'group relative grid items-center gap-3 rounded-2xl px-3 transition-colors',
        density === 'comfortable' ? 'py-2' : 'py-1.5',
        isCurrent ? 'bg-flame-500/10 ring-1 ring-flame-500/30' : 'hover:bg-white/[0.04]',
      )}
      style={{
        gridTemplateColumns: showArtwork ? '24px 56px 1fr 96px 80px 60px' : '24px 1fr 96px 80px 60px',
      }}
    >
      <div className="w-6 text-right text-[11px] tabular-nums text-mist-400">
        <span className={cn('block group-hover:hidden', isCurrent && 'hidden')}>
          {typeof index === 'number' ? index + 1 : ''}
        </span>
        <button
          onClick={onClick}
          className={cn(
            'mx-auto hidden h-6 w-6 place-items-center rounded-full text-flame-400 group-hover:grid',
            isCurrent && 'grid',
          )}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause size={12} /> : <Play size={12} />}
        </button>
      </div>
      {showArtwork && (
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-white/[0.04]">
          {track.artwork_url ? (
            <img
              src={track.artwork_url.replace('-large', '-t120x120')}
              alt={track.title}
              className="h-full w-full object-cover transition-transform duration-500 ease-snappy group-hover:scale-110"
            />
          ) : (
            <span className="block h-full w-full animate-shimmer bg-[length:200%_100%] bg-gradient-to-r from-white/5 via-white/15 to-white/5" />
          )}
          {isCurrent && (
            <span className="absolute inset-0 bg-ink-950/40 ring-1 ring-flame-500/60" />
          )}
        </div>
      )}
      <div className="min-w-0">
        <button
          onClick={onClick}
          className="block w-full text-left"
        >
          <div className={cn('truncate text-[13px] font-medium', isCurrent ? 'text-flame-300' : 'text-mist-50')}>
            {track.title}
          </div>
        </button>
        <Link
          to={`/user/${track.user.id}`}
          className="block truncate text-[11px] text-mist-300 hover:text-mist-50"
        >
          {track.user.username}
        </Link>
      </div>
      <div className="hidden text-[11px] text-mist-300 md:block">
        {compactNumber(track.playback_count)} plays
      </div>
      <div className="hidden text-[11px] text-mist-300 lg:block">
        {compactNumber(track.likes_count)} likes
      </div>
      <div className="flex items-center justify-end gap-1 text-[11px] tabular-nums text-mist-400">
        <Tooltip label="Add to queue">
          <button
            onClick={() => enqueueNext(track)}
            className="hidden h-7 w-7 place-items-center rounded-md text-mist-300 hover:bg-white/5 hover:text-mist-50 group-hover:grid"
          >
            <Plus size={13} />
          </button>
        </Tooltip>
        <Tooltip label="Like">
          <button className="hidden h-7 w-7 place-items-center rounded-md text-mist-300 hover:bg-white/5 hover:text-flame-400 group-hover:grid">
            <Heart size={13} />
          </button>
        </Tooltip>
        <Tooltip label="More">
          <button className="hidden h-7 w-7 place-items-center rounded-md text-mist-300 hover:bg-white/5 hover:text-mist-50 group-hover:grid">
            <MoreHorizontal size={14} />
          </button>
        </Tooltip>
        <span>{formatMs(track.duration)}</span>
      </div>
    </motion.div>
  );
}
