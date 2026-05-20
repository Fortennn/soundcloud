import { useLikedTracks } from '@/hooks/useSoundCloud';
import { TrackRow } from '@/components/tracks/TrackRow';
import { GlassPanel } from '@/components/primitives/GlassPanel';
import { Skeleton } from '@/components/primitives/Skeleton';
import { Heart } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { Avatar } from '@/components/primitives/Avatar';

export function LikedPage() {
  const { data: tracks, isLoading } = useLikedTracks();
  const user = useAuthStore((s) => s.user);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <section className="flex items-end gap-6 rounded-[28px] border border-white/[0.06] bg-gradient-to-br from-flame-500/20 via-transparent to-purple-500/10 p-8">
        <div className="grid h-44 w-44 place-items-center rounded-2xl bg-gradient-to-br from-flame-400 to-flame-700 shadow-[0_20px_60px_-10px_rgba(255,106,0,0.5)]">
          <Heart size={64} className="text-ink-950" fill="currentColor" />
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.32em] text-flame-400">Auto-generated</div>
          <h1 className="mt-2 text-5xl font-semibold text-mist-50">Liked tracks</h1>
          <div className="mt-3 flex items-center gap-2 text-[13px] text-mist-200">
            <Avatar src={user?.avatar_url} size={20} />
            <span>{user?.username}</span>
            <span className="text-mist-400">·</span>
            <span>{tracks?.length ?? 0} tracks</span>
          </div>
        </div>
      </section>

      <GlassPanel variant="thin" className="p-2">
        <div className="flex flex-col gap-1">
          {isLoading
            ? Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))
            : tracks?.map((t, i) => <TrackRow key={t.id} track={t} index={i} queue={tracks} />)}
        </div>
      </GlassPanel>
    </div>
  );
}
