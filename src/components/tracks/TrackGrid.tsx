import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SCTrack } from '@/lib/api/types';
import { compactNumber } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { usePlayerStore } from '@/store/player';
import { SPRING_SOFT } from '@/lib/utils/easings';

export function TrackGrid({ tracks, className }: { tracks: SCTrack[]; className?: string }) {
  const play = usePlayerStore((s) => s.play);
  return (
    <div
      className={cn(
        'grid gap-4',
        'grid-cols-[repeat(auto-fill,minmax(180px,1fr))]',
        className,
      )}
    >
      {tracks.map((t) => (
        <motion.div
          key={t.id}
          whileHover={{ y: -3 }}
          transition={SPRING_SOFT}
          className="group relative overflow-hidden rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/5 hover:bg-white/[0.06] hover:ring-flame-500/30"
        >
          <Link to={`/track/${t.id}`} className="block">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-white/[0.06]">
              {t.artwork_url ? (
                <img
                  src={t.artwork_url.replace('-large', '-t500x500')}
                  alt={t.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-flame-500/30 to-ink-700" />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <button
                aria-label={`Play ${t.title}`}
                onClick={(e) => {
                  e.preventDefault();
                  void play(t, tracks);
                }}
                className="absolute bottom-3 right-3 grid h-10 w-10 translate-y-3 place-items-center rounded-full bg-gradient-to-br from-flame-400 to-flame-600 text-ink-950 opacity-0 shadow-[0_18px_30px_-10px_rgba(255,106,0,0.6)] transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
              >
                <Play size={14} />
              </button>
            </div>
            <div className="mt-3 px-1">
              <div className="truncate text-[13px] font-semibold text-mist-50">{t.title}</div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-mist-300">
                <span className="truncate">{t.user.username}</span>
                <span>{compactNumber(t.playback_count)}</span>
              </div>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
