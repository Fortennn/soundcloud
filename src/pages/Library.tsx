import { useLikedTracks, useMyPlaylists, useLikedPlaylists } from '@/hooks/useSoundCloud';
import { PlaylistCard } from '@/components/tracks/PlaylistCard';
import { Skeleton } from '@/components/primitives/Skeleton';
import { TrackRow } from '@/components/tracks/TrackRow';
import { GlassPanel } from '@/components/primitives/GlassPanel';
import { useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { motion } from 'framer-motion';

type Tab = 'playlists' | 'liked-playlists' | 'tracks';

export function LibraryPage() {
  const [tab, setTab] = useState<Tab>('playlists');
  const { data: playlists } = useMyPlaylists();
  const { data: likedPlaylists } = useLikedPlaylists();
  const { data: liked } = useLikedTracks();

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="text-[11px] uppercase tracking-[0.3em] text-mist-300">Library</div>
        <h1 className="text-4xl font-semibold text-mist-50">Everything you keep close.</h1>
      </header>

      <nav className="flex gap-1 rounded-full bg-white/[0.04] p-1 ring-1 ring-white/5 self-start">
        {(
          [
            ['playlists', 'My playlists'],
            ['liked-playlists', 'Liked playlists'],
            ['tracks', 'Liked tracks'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={cn(
              'relative rounded-full px-4 py-1.5 text-[12px] transition-colors',
              tab === k ? 'text-ink-950' : 'text-mist-200 hover:text-mist-50',
            )}
          >
            {tab === k && (
              <motion.span
                layoutId="lib-tab"
                className="absolute inset-0 -z-10 rounded-full bg-gradient-to-br from-flame-400 to-flame-600"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            {label}
          </button>
        ))}
      </nav>

      {tab === 'playlists' && (
        <Grid>
          {(playlists ?? Array.from({ length: 8 })).map((p: any, i) =>
            p ? <PlaylistCard key={p.id} playlist={p} /> : <SkeletonCard key={i} />,
          )}
        </Grid>
      )}
      {tab === 'liked-playlists' && (
        <Grid>
          {(likedPlaylists ?? Array.from({ length: 8 })).map((p: any, i) =>
            p ? <PlaylistCard key={p.id} playlist={p} /> : <SkeletonCard key={i} />,
          )}
        </Grid>
      )}
      {tab === 'tracks' && (
        <GlassPanel variant="thin" className="p-2">
          <div className="flex flex-col gap-1">
            {(liked ?? Array.from({ length: 8 })).map((t: any, i) =>
              t ? (
                <TrackRow key={t.id} track={t} index={i} queue={liked!} />
              ) : (
                <Skeleton key={i} className="h-14 w-full" />
              ),
            )}
          </div>
        </GlassPanel>
      )}
    </div>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">{children}</div>;
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/5">
      <Skeleton className="aspect-square w-full" />
      <Skeleton className="mt-3 h-3 w-3/4" />
      <Skeleton className="mt-2 h-2.5 w-1/2" />
    </div>
  );
}
