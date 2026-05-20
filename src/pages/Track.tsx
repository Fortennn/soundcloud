import { useParams } from 'react-router-dom';
import { useTrack, useTrackRelated, useTrackComments } from '@/hooks/useSoundCloud';
import { Skeleton } from '@/components/primitives/Skeleton';
import { TrackGrid } from '@/components/tracks/TrackGrid';
import { NeonButton } from '@/components/primitives/NeonButton';
import { Heart, Play, Share2, MoreHorizontal } from 'lucide-react';
import { usePlayerStore } from '@/store/player';
import { Waveform } from '@/components/player/Waveform';
import { useDominantColor } from '@/hooks/useDominantColor';
import { compactNumber, relativeTime, formatMs } from '@/lib/utils/format';
import { Avatar } from '@/components/primitives/Avatar';

export function TrackPage() {
  const { id } = useParams();
  const { data: track, isLoading } = useTrack(id);
  const { data: related } = useTrackRelated(id);
  const { data: comments } = useTrackComments(id);
  useDominantColor(track?.artwork_url);
  const play = usePlayerStore((s) => s.play);
  const position = usePlayerStore((s) => s.position);
  const duration = usePlayerStore((s) => s.duration);
  const current = usePlayerStore((s) => s.current);
  const progress =
    current?.id === track?.id && duration > 0 ? position / duration : 0;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <section className="relative grid grid-cols-[280px_1fr] items-end gap-6 overflow-hidden rounded-[28px] border border-white/[0.06] bg-gradient-to-br from-flame-500/10 via-transparent to-purple-500/10 p-8">
        <div className="relative aspect-square overflow-hidden rounded-2xl ring-1 ring-white/10 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)]">
          {track?.artwork_url ? (
            <img
              src={track.artwork_url.replace('-large', '-t500x500')}
              alt={track.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <Skeleton className="h-full w-full" />
          )}
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.32em] text-flame-400">
            {track?.genre ?? 'Track'}
          </div>
          <h1 className="mt-2 text-balance text-5xl font-semibold leading-[1.05] text-mist-50">
            {track?.title ?? (isLoading ? 'Loading…' : 'Unknown track')}
          </h1>
          <div className="mt-3 flex items-center gap-3 text-[13px] text-mist-200">
            <Avatar src={track?.user?.avatar_url} size={28} />
            <span>{track?.user?.username}</span>
            <span className="text-mist-400">·</span>
            <span>{compactNumber(track?.playback_count ?? 0)} plays</span>
            <span className="text-mist-400">·</span>
            <span>{formatMs(track?.duration ?? 0)}</span>
          </div>
          <div className="mt-5">
            <Waveform
              url={track?.waveform_url}
              progress={progress}
              onSeek={(p) =>
                current?.id === track?.id && duration && usePlayerStore.getState().seek(p * duration)
              }
              height={72}
            />
          </div>
          <div className="mt-5 flex items-center gap-2">
            <NeonButton
              variant="primary"
              size="lg"
              onClick={() => track && play(track)}
              disabled={!track}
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

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-3 text-[11px] uppercase tracking-[0.22em] text-mist-300">Related</div>
          {related ? <TrackGrid tracks={related} /> : <Skeleton className="h-64 w-full" />}
        </div>
        <aside className="flex flex-col gap-3">
          <div className="text-[11px] uppercase tracking-[0.22em] text-mist-300">
            Comments {comments?.length ? `· ${comments.length}` : ''}
          </div>
          <div className="flex flex-col gap-2 rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/5">
            {(comments ?? []).slice(0, 12).map((c) => (
              <div key={c.id} className="flex gap-2 rounded-xl px-2 py-1.5 hover:bg-white/[0.04]">
                <Avatar src={c.user?.avatar_url} size={26} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-semibold text-mist-50">{c.user?.username ?? 'anon'}</span>
                    <span className="text-mist-400">{relativeTime(c.created_at)}</span>
                  </div>
                  <p className="mt-0.5 truncate text-[12px] text-mist-200">{c.body}</p>
                </div>
              </div>
            ))}
            {!comments?.length && (
              <p className="px-2 py-4 text-center text-[12px] text-mist-400">No comments yet.</p>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}
