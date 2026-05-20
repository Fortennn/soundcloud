import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { queryClient } from '@/lib/cache/queryClient';
import { TokenGate } from '@/components/auth/TokenGate';
import { AppShell } from '@/components/layout/AppShell';
import { MiniPlayer } from '@/components/layout/MiniPlayer';
import { HomePage } from '@/pages/Home';
import { FeedPage } from '@/pages/Feed';
import { SearchPage } from '@/pages/Search';
import { LibraryPage } from '@/pages/Library';
import { LikedPage } from '@/pages/Liked';
import { HistoryPage } from '@/pages/History';
import { FollowingPage } from '@/pages/Following';
import { PlaylistPage } from '@/pages/Playlist';
import { ArtistPage } from '@/pages/Artist';
import { TrackPage } from '@/pages/Track';
import { SettingsPage } from '@/pages/Settings';
import { useAuthStore } from '@/store/auth';
import { usePlayerStore } from '@/store/player';

function GlobalHotkeys() {
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const toggleFullscreen = usePlayerStore((s) => s.toggleFullscreen);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 'ArrowRight' && e.shiftKey) {
        void next();
      } else if (e.key === 'ArrowLeft' && e.shiftKey) {
        void prev();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [togglePlay, toggleFullscreen, next, prev]);
  return null;
}

function BootstrapUser() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const status = useAuthStore((s) => s.status);
  const setUser = useAuthStore((s) => s.setUser);
  const client = useAuthStore((s) => s.client);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (!token || user || status === 'authenticating' || !client) return;
    client
      .me()
      .then((u) => setUser(u))
      .catch(() => logout());
  }, [token, user, status, client, setUser, logout]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <BootstrapUser />
        <GlobalHotkeys />
        <Routes>
          <Route path="/mini" element={<MiniPlayer />} />
          <Route
            path="/*"
            element={
              <TokenGate>
                <AppShell />
              </TokenGate>
            }
          >
            <Route index element={<HomePage />} />
            <Route path="feed" element={<FeedPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="library" element={<LibraryPage />} />
            <Route path="liked" element={<LikedPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="following" element={<FollowingPage />} />
            <Route path="playlist/:id" element={<PlaylistPage />} />
            <Route path="user/:id" element={<ArtistPage />} />
            <Route path="track/:id" element={<TrackPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </QueryClientProvider>
  );
}
