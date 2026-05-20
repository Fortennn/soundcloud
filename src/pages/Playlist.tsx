import { useParams } from 'react-router-dom';
import { usePlaylist } from '@/hooks/useSoundCloud';
import { useMemo } from 'react';
import { TrackRow } from '@/components/tracks/TrackRow';
import { GlassPanel } from '@/components/primitives/GlassPanel';
import { Skeleton } from '@/components/primitives/Skeleton';
import { NeonButton } from '@/components/primitives/NeonButton';
import { Play, Heart, Share2, MoreHorizontal } from 'lucide-react';
import { usePlayerStore } from '@/store/player';
import { useDominantColor } from '@/hooks/useDominantColor';
import type { SCTrack } from '@/lib/api/types';
import { formatMs } from '@/lib/utils/format';

export function PlaylistPage() {
  const { id } = useParams();
  const { data: playlist, isLoading } = usePlaylist(id);
  useDominantColor(playlist?.artwork_url);
  const play = usePlayerStore((s) => s.play);

  const tracks = useMemo<SCTrack[]>(
    () => (playlist?.tracks?.filter((t): t is SCTrack => !!t && 'user' in t) ?? []) as SCTrack[],
    [playlist?.tracks],
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <section className="relative flex items-end gap-6 overflow-hidden rounded-[28px] border border-white/[0.06] bg-gradient-to-br from-flame-500/10 via-transparent to-purple-500/10 p-8">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-flame-500/30 blur-3xl" />
        <div className="relative h-52 w-52 shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/10 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)]">
          {playlist?.artwork_url ? (
            <img
              src={playlist.artwork_url.replace('-large', '-t500x500')}
              alt={playlist.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <Skeleton className="h-full w-full" />
          )}
        </div>
        <div className="relative">
          <div className="text-[11px] uppercase tracking-[0.32em] text-flame-400">
            {playlist?.is_album ? 'Album' : 'Playlist'}
          </div>
          <h1 className="mt-2 text-balance text-5xl font-semibold leading-[1.05] text-mist-50">
            {playlist?.title ?? 'Loading…'}
          </h1>
          <p className="mt-3 max-w-xl text-[13px] text-mist-200 line-clamp-3">
            {playlist?.description ?? ''}
          </p>
          <div className="mt-6 flex items-center gap-2">
            <NeonButton
              variant="primary"
              size="lg"
              onClick={() => {
                if (tracks[0]) void play(tracks[0], tracks);
              }}
            >
              <Play size={16} /> Play
            </NeonButton>
            <NeonButton variant="outline" size="lg">
              <Heart size={14} /> Like
            </NeonButton>
            <NeonButton variant="ghost" size="icon">
              <Share2 size={14} />
            </NeonButton>
            <NeonButton variant="ghost" size="icon">
              <MoreHorizontal size={14} />
            </NeonButton>
          </div>
        </div>
      </section>

      <GlassPanel variant="thin" className="p-2">
        <div className="flex flex-col gap-1">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)
            : tracks.map((t, i) => <TrackRow key={t.id} track={t} index={i} queue={tracks} />)}
        </div>
        {!isLoading && (
          <div className="px-3 py-2 text-[11px] text-mist-400">
            {tracks.length} tracks · {formatMs((playlist?.duration ?? 0))}
          </div>
        )}
      </GlassPanel>
    </div>
  );
}
