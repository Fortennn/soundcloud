import { useFollowings } from '@/hooks/useSoundCloud';
import { ArtistCard } from '@/components/tracks/ArtistCard';
import { Skeleton } from '@/components/primitives/Skeleton';

export function FollowingPage() {
  const { data, isLoading } = useFollowings();

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="text-[11px] uppercase tracking-[0.3em] text-mist-300">Following</div>
        <h1 className="text-4xl font-semibold text-mist-50">
          {data?.length ?? '—'} artists you follow.
        </h1>
      </header>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
        {isLoading
          ? Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-3 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/5">
                <Skeleton radius="full" className="h-24 w-24" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))
          : data?.map((u) => <ArtistCard key={u.id} user={u} />)}
      </div>
    </div>
  );
}
