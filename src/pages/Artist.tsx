import { useParams } from 'react-router-dom';
import { useUser, useUserTopTracks, useUserTracks, useUserPlaylists } from '@/hooks/useSoundCloud';
import { TrackRow } from '@/components/tracks/TrackRow';
import { TrackGrid } from '@/components/tracks/TrackGrid';
import { PlaylistCard } from '@/components/tracks/PlaylistCard';
import { GlassPanel } from '@/components/primitives/GlassPanel';
import { Skeleton } from '@/components/primitives/Skeleton';
import { Avatar } from '@/components/primitives/Avatar';
import { compactNumber } from '@/lib/utils/format';
import { Users, MapPin, BadgeCheck } from 'lucide-react';

export function ArtistPage() {
  const { id } = useParams();
  const { data: user } = useUser(id);
  const { data: top } = useUserTopTracks(id);
  const { data: tracks } = useUserTracks(id);
  const { data: playlists } = useUserPlaylists(id);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <section className="relative flex items-end gap-6 overflow-hidden rounded-[28px] border border-white/[0.06] bg-gradient-to-br from-flame-500/10 via-transparent to-purple-500/10 p-8">
        <Avatar src={user?.avatar_url} size={156} className="ring-2 ring-flame-500/30" />
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.32em] text-flame-400">
            Artist {user?.verified && <BadgeCheck size={14} />}
          </div>
          <h1 className="mt-2 text-5xl font-semibold text-mist-50">
            {user?.username ?? <Skeleton className="h-12 w-64" />}
          </h1>
          <div className="mt-3 flex items-center gap-4 text-[13px] text-mist-200">
            <span className="inline-flex items-center gap-1">
              <Users size={14} className="text-mist-400" /> {compactNumber(user?.followers_count ?? 0)} followers
            </span>
            {(user?.city || user?.country) && (
              <span className="inline-flex items-center gap-1">
                <MapPin size={14} className="text-mist-400" /> {[user.city, user.country].filter(Boolean).join(', ')}
              </span>
            )}
          </div>
          {user?.description && (
            <p className="mt-3 max-w-xl text-[13px] text-mist-200 line-clamp-3">{user.description}</p>
          )}
        </div>
      </section>

      <section>
        <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-mist-300">Top tracks</div>
        <GlassPanel variant="thin" className="p-2">
          <div className="flex flex-col gap-1">
            {(top ?? Array.from({ length: 5 })).map((t: any, i) =>
              t ? (
                <TrackRow key={t.id} track={t} index={i} queue={top!} />
              ) : (
                <Skeleton key={i} className="h-14 w-full" />
              ),
            )}
          </div>
        </GlassPanel>
      </section>

      <section>
        <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-mist-300">Releases</div>
        {tracks ? <TrackGrid tracks={tracks.slice(0, 12)} /> : <Skeleton className="h-64 w-full" />}
      </section>

      {!!playlists?.length && (
        <section>
          <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-mist-300">Playlists</div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
            {playlists.slice(0, 8).map((p) => (
              <PlaylistCard key={p.id} playlist={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
