import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import type { SCPlaylist } from '@/lib/api/types';
import { cn } from '@/lib/utils/cn';
import { compactNumber } from '@/lib/utils/format';
import { SPRING_SOFT } from '@/lib/utils/easings';

interface PlaylistCardProps {
  playlist: SCPlaylist;
  onPlay?: () => void;
  variant?: 'wide' | 'square';
  className?: string;
}

export function PlaylistCard({ playlist, onPlay, variant = 'square', className }: PlaylistCardProps) {
  return (
    <motion.div
      layout
      whileHover={{ y: -3 }}
      transition={SPRING_SOFT}
      className={cn(
        'group relative overflow-hidden rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/5 transition-all hover:bg-white/[0.05] hover:ring-flame-500/30',
        className,
      )}
    >
      <Link to={`/playlist/${playlist.id}`} className="block">
        <div
          className={cn(
            'relative overflow-hidden rounded-xl bg-white/[0.06]',
            variant === 'wide' ? 'aspect-[16/10]' : 'aspect-square',
          )}
        >
          {playlist.artwork_url ? (
            <img
              src={playlist.artwork_url.replace('-large', '-t500x500')}
              alt={playlist.title}
              className="h-full w-full object-cover transition-transform duration-700 ease-snappy group-hover:scale-110"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-flame-500/40 to-ink-700" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          <motion.button
            onClick={(e) => {
              e.preventDefault();
              onPlay?.();
            }}
            initial={{ opacity: 0, y: 12 }}
            whileHover={{ scale: 1.08 }}
            animate={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 0, y: 12 }}
            transition={SPRING_SOFT}
            className="absolute bottom-3 right-3 grid h-11 w-11 translate-y-3 place-items-center rounded-full bg-gradient-to-br from-flame-400 to-flame-600 text-ink-950 opacity-0 shadow-[0_18px_30px_-10px_rgba(255,106,0,0.6)] transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
            aria-label={`Play ${playlist.title}`}
          >
            <Play size={16} />
          </motion.button>
        </div>
        <div className="mt-3 px-1">
          <div className="truncate text-[13px] font-semibold text-mist-50">{playlist.title}</div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-mist-300">
            <span className="truncate">{playlist.user.username}</span>
            <span>{compactNumber(playlist.track_count ?? 0)} tracks</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
