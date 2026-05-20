import { useState, useDeferredValue, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useSearch } from '@/hooks/useSoundCloud';
import { TrackRow } from '@/components/tracks/TrackRow';
import { PlaylistCard } from '@/components/tracks/PlaylistCard';
import { ArtistCard } from '@/components/tracks/ArtistCard';
import { GlassPanel } from '@/components/primitives/GlassPanel';
import { Skeleton } from '@/components/primitives/Skeleton';
import type { SCPlaylist, SCTrack, SCUser } from '@/lib/api/types';

export function SearchPage() {
  const [q, setQ] = useState('');
  const dq = useDeferredValue(q);
  const { data, isFetching } = useSearch(dq);

  const buckets = useMemo(() => {
    const tracks: SCTrack[] = [];
    const playlists: SCPlaylist[] = [];
    const users: SCUser[] = [];
    for (const item of data?.collection ?? []) {
      if ((item as SCTrack).kind === 'track') tracks.push(item as SCTrack);
      else if ((item as SCPlaylist).kind === 'playlist' || (item as SCPlaylist).kind === 'system-playlist')
        playlists.push(item as SCPlaylist);
      else if ('username' in item && !('kind' in item)) users.push(item as SCUser);
    }
    return { tracks, playlists, users };
  }, [data]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="text-[11px] uppercase tracking-[0.3em] text-mist-300">Search</div>
        <h1 className="text-4xl font-semibold text-mist-50">Find anything across SoundCloud.</h1>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-3 rounded-2xl bg-white/[0.04] px-4 py-3 ring-1 ring-white/10 focus-within:ring-flame-500/50"
      >
        <Search size={16} className="text-mist-300" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search tracks, playlists, artists…"
          className="w-full bg-transparent text-[15px] text-mist-50 placeholder:text-mist-400 focus:outline-none"
        />
        {isFetching && (
          <span className="text-[11px] uppercase tracking-[0.18em] text-mist-300">Searching…</span>
        )}
      </motion.div>

      {dq.trim().length < 2 ? (
        <p className="text-[13px] text-mist-300">Start typing to search.</p>
      ) : (
        <>
          {!!buckets.users.length && (
            <section>
              <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-mist-300">Artists</div>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
                {buckets.users.slice(0, 8).map((u) => (
                  <ArtistCard key={u.id} user={u} />
                ))}
              </div>
            </section>
          )}
          {!!buckets.playlists.length && (
            <section>
              <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-mist-300">Playlists</div>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
                {buckets.playlists.slice(0, 8).map((p) => (
                  <PlaylistCard key={p.id} playlist={p} />
                ))}
              </div>
            </section>
          )}
          {buckets.tracks.length ? (
            <section>
              <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-mist-300">Tracks</div>
              <GlassPanel variant="thin" className="p-2">
                <div className="flex flex-col gap-1">
                  {buckets.tracks.map((t, i) => (
                    <TrackRow key={t.id} track={t} index={i} queue={buckets.tracks} />
                  ))}
                </div>
              </GlassPanel>
            </section>
          ) : (
            isFetching && <Skeleton className="h-64 w-full" />
          )}
        </>
      )}
    </div>
  );
}
