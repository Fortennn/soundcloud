import { useAuthStore } from '@/store/auth';
import { NeonButton } from '@/components/primitives/NeonButton';
import { GlassPanel } from '@/components/primitives/GlassPanel';
import { Avatar } from '@/components/primitives/Avatar';
import { LogOut, Bell, Sparkles, Cpu, Monitor } from 'lucide-react';
import { desktop } from '@/lib/desktop/bridge';
import { useState } from 'react';
import { compactNumber } from '@/lib/utils/format';
import { useUiStore } from '@/store/ui';

export function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const accent = useUiStore((s) => s.accentRGB);
  const [notifTitle, setNotifTitle] = useState('Soundwave');
  const [theme, setTheme] = useState<'system' | 'dark' | 'light'>('dark');

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="text-[11px] uppercase tracking-[0.3em] text-mist-300">Settings</div>
        <h1 className="text-4xl font-semibold text-mist-50">Tune Soundwave to your taste.</h1>
      </header>

      <GlassPanel className="p-5">
        <div className="flex items-center gap-4">
          <Avatar src={user?.avatar_url} size={56} ring />
          <div className="flex-1">
            <div className="text-[15px] font-semibold text-mist-50">{user?.username}</div>
            <div className="text-[12px] text-mist-300">
              {compactNumber(user?.followers_count ?? 0)} followers ·{' '}
              {compactNumber(user?.track_count ?? 0)} tracks
            </div>
          </div>
          <NeonButton variant="outline" onClick={logout}>
            <LogOut size={14} /> Sign out
          </NeonButton>
        </div>
      </GlassPanel>

      <GlassPanel className="p-5">
        <Header title="Appearance" icon={<Sparkles size={14} className="text-flame-400" />} />
        <div className="mt-4 grid grid-cols-3 gap-2">
          {(['system', 'dark', 'light'] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                setTheme(t);
                desktop.theme.set(t);
              }}
              className={`rounded-xl px-3 py-3 text-left text-[12px] uppercase tracking-[0.18em] ring-1 transition-colors ${
                theme === t
                  ? 'bg-flame-500/15 ring-flame-500/40 text-flame-300'
                  : 'bg-white/[0.04] ring-white/5 text-mist-200 hover:bg-white/[0.06]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl ring-1 ring-white/10"
            style={{ background: `rgb(${accent.r}, ${accent.g}, ${accent.b})` }} />
          <div>
            <div className="text-[12px] font-medium text-mist-50">Dynamic accent</div>
            <div className="text-[11px] text-mist-400">
              Auto-extracted from your currently playing artwork.
            </div>
          </div>
        </div>
      </GlassPanel>

      <GlassPanel className="p-5">
        <Header title="Desktop" icon={<Monitor size={14} className="text-flame-400" />} />
        <div className="mt-4 grid gap-3">
          <Row
            title="Mini player"
            description="Pop out a compact always-on-top player window."
            action={
              <NeonButton variant="outline" onClick={() => desktop.window.openMiniPlayer()}>
                Open
              </NeonButton>
            }
          />
          <Row
            title="Send test notification"
            description="Verify native desktop notifications are wired up."
            action={
              <NeonButton
                variant="outline"
                onClick={() =>
                  desktop.notify({
                    title: notifTitle,
                    body: 'Now playing: a brand new vibe.',
                  })
                }
              >
                <Bell size={14} /> Notify
              </NeonButton>
            }
          />
          <Row
            title="Notification title"
            description="Customize the notification heading."
            action={
              <input
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                className="w-44 rounded-lg bg-white/[0.04] px-3 py-1.5 text-[12px] text-mist-50 ring-1 ring-white/10 focus:outline-none focus:ring-flame-500/50"
              />
            }
          />
        </div>
      </GlassPanel>

      <GlassPanel className="p-5">
        <Header title="Engine" icon={<Cpu size={14} className="text-flame-400" />} />
        <div className="mt-4 grid gap-3 text-[12px] text-mist-300">
          <Row title="Audio backend" description="WebAudio + HTMLAudio. HQ progressive streams." action={<span className="text-mist-100">Auto</span>} />
          <Row title="Hardware acceleration" description="GPU-accelerated rendering pipeline." action={<span className="text-flame-400">Enabled</span>} />
          <Row title="Cache" description="In-memory query cache + persisted token." action={<span className="text-mist-100">Active</span>} />
        </div>
      </GlassPanel>
    </div>
  );
}

function Header({ title, icon }: { title: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-mist-300">
      {icon}
      <span>{title}</span>
    </div>
  );
}

function Row({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-white/[0.02] px-3 py-2 ring-1 ring-white/5">
      <div>
        <div className="text-[13px] font-medium text-mist-50">{title}</div>
        <div className="text-[11px] text-mist-400">{description}</div>
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  );
}
