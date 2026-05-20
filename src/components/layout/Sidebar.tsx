import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Compass,
  ListMusic,
  Heart,
  History,
  Users,
  Search,
  Settings,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { useUiStore } from '@/store/ui';
import { useAuthStore } from '@/store/auth';
import { useMyPlaylists } from '@/hooks/useSoundCloud';
import { cn } from '@/lib/utils/cn';
import { Avatar } from '@/components/primitives/Avatar';
import { Tooltip } from '@/components/primitives/Tooltip';
import { SPRING_SOFT } from '@/lib/utils/easings';

const NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/feed', label: 'Feed', icon: Compass },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/library', label: 'Library', icon: ListMusic },
  { to: '/liked', label: 'Liked', icon: Heart },
  { to: '/history', label: 'History', icon: History },
  { to: '/following', label: 'Following', icon: Users },
] as const;

export function Sidebar() {
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggle = useUiStore((s) => s.toggleSidebar);
  const user = useAuthStore((s) => s.user);
  const { data: playlists } = useMyPlaylists();

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 76 : 268 }}
      transition={SPRING_SOFT}
      className="relative z-20 flex h-full shrink-0 flex-col gap-3 border-r border-white/[0.04] bg-ink-900/40 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between px-4 pt-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Avatar src={user?.avatar_url} size={32} ring />
            <div className="leading-tight">
              <div className="truncate text-[13px] font-semibold text-mist-50">
                {user?.username ?? 'Listener'}
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-mist-300">
                Premium · Active
              </div>
            </div>
          </div>
        )}
        {collapsed && <Avatar src={user?.avatar_url} size={36} ring />}
        <Tooltip label={collapsed ? 'Expand' : 'Collapse'} side="right">
          <button
            onClick={toggle}
            aria-label="Toggle sidebar"
            className={cn(
              'no-drag grid h-7 w-7 place-items-center rounded-lg text-mist-300 hover:bg-white/5 hover:text-mist-50 transition-colors',
              collapsed && 'self-center',
            )}
          >
            {collapsed ? <ChevronsRight size={14} /> : <ChevronsLeft size={14} />}
          </button>
        </Tooltip>
      </div>

      <nav className="flex flex-col gap-0.5 px-3">
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={'end' in item ? !!item.end : false}>
            {({ isActive }) => <NavItem icon={item.icon} label={item.label} active={isActive} collapsed={collapsed} />}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="mt-2 px-5">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-mist-300">
            <span>Playlists</span>
            <span className="text-mist-400">{playlists?.length ?? 0}</span>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3 pb-2 scrollbar-hidden mask-fade-y">
        {!collapsed &&
          (playlists ?? Array.from({ length: 6 })).slice(0, 24).map((p: any, i: number) => (
            <NavLink
              key={p?.id ?? `s-${i}`}
              to={p?.id ? `/playlist/${p.id}` : '#'}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-2 py-1.5 text-[13px] transition-colors',
                  isActive ? 'bg-white/[0.06] text-mist-50' : 'text-mist-200 hover:bg-white/[0.04] hover:text-mist-50',
                )
              }
            >
              <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-md bg-white/[0.04]">
                {p?.artwork_url ? (
                  <img
                    src={p.artwork_url.replace('-large', '-t120x120')}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <span className="block h-full w-full animate-shimmer bg-[length:200%_100%] bg-gradient-to-r from-white/5 via-white/15 to-white/5" />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate">{p?.title ?? '…'}</span>
            </NavLink>
          ))}
      </div>

      <div className="border-t border-white/[0.04] px-3 py-3">
        <NavLink to="/settings">
          {({ isActive }) => <NavItem icon={Settings} label="Settings" active={isActive} collapsed={collapsed} />}
        </NavLink>
        {!collapsed && (
          <div className="mt-3 flex items-center justify-between rounded-xl bg-gradient-to-br from-flame-500/20 via-flame-500/0 to-transparent p-3 ring-1 ring-flame-500/20">
            <div className="flex items-center gap-2 text-[12px] text-mist-50">
              <Sparkles size={14} className="text-flame-400" />
              <span>Cinematic Mode</span>
            </div>
            <span className="rounded-full bg-flame-500/20 px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] text-flame-400">
              On
            </span>
          </div>
        )}
      </div>
    </motion.aside>
  );
}

function NavItem({
  icon: Icon,
  label,
  active,
  collapsed,
}: {
  icon: LucideIcon;
  label: string;
  active: boolean;
  collapsed: boolean;
}) {
  return (
    <Tooltip label={collapsed ? label : ''} side="right" className="block">
      <span
        className={cn(
          'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] transition-colors',
          active ? 'text-mist-50' : 'text-mist-200 hover:text-mist-50',
        )}
      >
        {active && (
          <motion.span
            layoutId="sidebar-active"
            className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-br from-flame-500/30 via-flame-500/10 to-transparent ring-1 ring-flame-500/40 shadow-[0_8px_30px_-12px_rgba(255,106,0,0.5)]"
            transition={SPRING_SOFT}
          />
        )}
        <Icon size={16} className={active ? 'text-flame-400' : 'text-mist-300'} />
        {!collapsed && <span className="truncate">{label}</span>}
      </span>
    </Tooltip>
  );
}
