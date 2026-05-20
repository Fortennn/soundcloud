import { motion } from 'framer-motion';
import { Sparkles, Flame, Radio, Headphones } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import {
  useStream,
  useMyPlaylists,
  useHistory,
  useLikedTracks,
} from '@/hooks/useSoundCloud';
import { PlaylistCard } from '@/components/tracks/PlaylistCard';
import { TrackGrid } from '@/components/tracks/TrackGrid';
import { TrackRow } from '@/components/tracks/TrackRow';
import { Skeleton } from '@/components/primitives/Skeleton';
import { GlassPanel } from '@/components/primitives/GlassPanel';
import { compactNumber } from '@/lib/utils/format';
import type { SCStreamItem } from '@/lib/api/types';

export function HomePage() {
  const user = useAuthStore((s) => s.user);
  const { data: stream } = useStream();
  const { data: playlists } = useMyPlaylists();
  const { data: history } = useHistory();
  const { data: likes } = useLikedTracks();

  const featuredTracks = (stream?.collection ?? [])
    .filter((i): i is Extract<SCStreamItem, { type: 'track' | 'track-repost' }> => 'track' in i)
    .slice(0, 12)
    .map((i) => i.track);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12">
      <Hero username={user?.username ?? 'Listener'} />

      <Section
        title="Pick up where you left off"
        subtitle="Your latest plays, restored — exactly as you left them."
        icon={<Headphones size={14} />}
      >
        {history ? (
          <TrackGrid tracks={history.slice(0, 8)} />
        ) : (
          <SkeletonGrid />
        )}
      </Section>

      <Section
        title="Made for you"
        subtitle="Fresh from your feed and the artists you follow."
        icon={<Flame size={14} className="text-flame-400" />}
      >
        {featuredTracks.length ? (
          <TrackGrid tracks={featuredTracks} />
        ) : (
          <SkeletonGrid />
        )}
      </Section>

      <Section
        title="Your playlists"
        subtitle="Curated by you, polished by Soundwave."
        icon={<Sparkles size={14} />}
      >
        {playlists ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
            {playlists.slice(0, 10).map((p) => (
              <PlaylistCard key={p.id} playlist={p} />
            ))}
          </div>
        ) : (
          <SkeletonGrid count={5} />
        )}
      </Section>

      <Section
        title="Recently liked"
        subtitle="Your last 12 hearts — replayed instantly."
        icon={<Radio size={14} className="text-flame-400" />}
      >
        {likes ? (
          <GlassPanel variant="thin" className="p-2">
            <div className="flex flex-col gap-1">
              {likes.slice(0, 12).map((t, i) => (
                <TrackRow key={t.id} track={t} index={i} queue={likes} />
              ))}
            </div>
          </GlassPanel>
        ) : (
          <SkeletonGrid count={4} />
        )}
      </Section>
    </div>
  );
}

function Hero({ username }: { username: string }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-[28px] border border-white/[0.06] bg-gradient-to-br from-flame-500/10 via-transparent to-purple-500/10 p-8"
    >
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-flame-500/30 blur-3xl" />
      <div className="absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-purple-500/10 blur-3xl" />
      <div className="relative z-10 max-w-2xl">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.32em] text-flame-400">
          <Sparkles size={12} /> Cinematic Edition
        </div>
        <h1 className="mt-4 text-balance text-5xl font-semibold leading-[1.05] text-mist-50">
          Welcome back, <span className="neon-text text-flame-400">{username}</span>.
        </h1>
        <p className="mt-3 max-w-lg text-[14px] text-mist-200">
          Your library, your feed, your queue — re-imagined as a futuristic music ecosystem. Click any track
          to play instantly. Press <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[11px]">Space</kbd> to
          pause, <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[11px]">F</kbd> for fullscreen.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-[12px] text-mist-200">
          <Stat label="Tracks streamed" value="∞" />
          <Stat label="Audio quality" value="HQ" />
          <Stat label="Smoothness" value="144hz" />
          <Stat label="Mode" value="Immersive" />
        </div>
      </div>
    </motion.section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/[0.04] px-3 py-2 ring-1 ring-white/5">
      <div className="text-[10px] uppercase tracking-[0.22em] text-mist-300">{label}</div>
      <div className="text-base font-semibold text-mist-50">{value}</div>
    </div>
  );
}

function Section({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <header className="mb-4 flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-mist-300">
            {icon}
            <span>{title}</span>
          </div>
          {subtitle && <p className="mt-1 text-[12px] text-mist-400">{subtitle}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}

function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/5">
          <Skeleton className="aspect-square w-full" radius="md" />
          <Skeleton className="mt-3 h-3 w-3/4" />
          <Skeleton className="mt-2 h-2.5 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export { compactNumber };
