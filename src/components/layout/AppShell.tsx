import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Titlebar } from './Titlebar';
import { Sidebar } from './Sidebar';
import { NowPlayingBar } from './NowPlayingBar';
import { AmbientBackground } from '@/components/fx/AmbientBackground';
import { MouseGlow } from '@/components/fx/MouseGlow';
import { QueueDrawer } from '@/components/player/QueueDrawer';
import { FullscreenPlayer } from '@/components/player/FullscreenPlayer';
import { useEffect } from 'react';
import { usePlayerStore } from '@/store/player';

export function AppShell() {
  const location = useLocation();
  const attach = usePlayerStore((s) => s.attachEngine);
  useEffect(() => attach(), [attach]);

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden">
      <AmbientBackground />
      <MouseGlow />
      <Titlebar />
      <div className="relative flex min-h-0 flex-1">
        <Sidebar />
        <main className="relative flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(8px)' }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="h-full overflow-y-auto px-8 pt-6 pb-8 mask-fade-y"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <NowPlayingBar />
      <QueueDrawer />
      <FullscreenPlayer />
    </div>
  );
}
