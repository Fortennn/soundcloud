import { useHistory } from '@/hooks/useSoundCloud';
import { TrackRow } from '@/components/tracks/TrackRow';
import { GlassPanel } from '@/components/primitives/GlassPanel';
import { Skeleton } from '@/components/primitives/Skeleton';

export function HistoryPage() {
  const { data, isLoading } = useHistory();
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="text-[11px] uppercase tracking-[0.3em] text-mist-300">History</div>
        <h1 className="text-4xl font-semibold text-mist-50">Everything you&apos;ve recently played.</h1>
      </header>

      <GlassPanel variant="thin" className="p-2">
        <div className="flex flex-col gap-1">
          {isLoading
            ? Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)
            : data?.map((t, i) => <TrackRow key={`${t.id}-${i}`} track={t} index={i} queue={data} />)}
        </div>
      </GlassPanel>
    </div>
  );
}
