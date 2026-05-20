import { useStream, useReposts } from '@/hooks/useSoundCloud';
import { TrackRow } from '@/components/tracks/TrackRow';
import { PlaylistCard } from '@/components/tracks/PlaylistCard';
import { GlassPanel } from '@/components/primitives/GlassPanel';
import { Skeleton } from '@/components/primitives/Skeleton';
import type { SCStreamItem, SCTrack } from '@/lib/api/types';
import { useMemo } from 'react';

export function FeedPage() {
  const { data: stream, isLoading } = useStream();
  const { data: reposts } = useReposts();

  const tracks = useMemo<SCTrack[]>(() => {
    const all = (stream?.collection ?? []).filter((i): i is Extract<SCStreamItem, { type: 'track' | 'track-repost' }> =>
      'track' in i,
    );
    return all.map((i) => i.track);
  }, [stream]);

  const playlists = (stream?.collection ?? []).filter(
    (i): i is Extract<SCStreamItem, { type: 'playlist' | 'playlist-repost' }> => 'playlist' in i,
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <header className="flex flex-col gap-2">
        <div className="text-[11px] uppercase tracking-[0.3em] text-mist-300">Feed</div>
        <h1 className="text-4xl font-semibold text-mist-50">Latest from the artists you follow.</h1>
      </header>

      {!!playlists.length && (
        <section>
          <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-mist-300">Fresh playlists</div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
            {playlists.slice(0, 6).map((p) => (
              <PlaylistCard key={p.playlist.id} playlist={p.playlist} />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-mist-300">New uploads</div>
        <GlassPanel variant="thin" className="p-2">
          <div className="flex flex-col gap-1">
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)
              : tracks.map((t, i) => <TrackRow key={t.id} track={t} index={i} queue={tracks} />)}
          </div>
        </GlassPanel>
      </section>

      {!!reposts?.collection?.length && (
        <section>
          <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-mist-300">Reposts you might like</div>
          <GlassPanel variant="thin" className="p-2">
            <div className="flex flex-col gap-1">
              {reposts.collection
                .filter((i): i is Extract<SCStreamItem, { type: 'track' | 'track-repost' }> => 'track' in i)
                .slice(0, 10)
                .map((i, idx) => (
                  <TrackRow key={i.track.id} track={i.track} index={idx} />
                ))}
            </div>
          </GlassPanel>
        </section>
      )}
    </div>
  );
}
