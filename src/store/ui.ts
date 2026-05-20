import { create } from 'zustand';
import { getPersisted, setPersisted } from '@/lib/cache/persistedStore';

interface UIState {
  sidebarCollapsed: boolean;
  queueOpen: boolean;
  lyricsMode: boolean;
  windowMaximized: boolean;
  windowFocused: boolean;
  accentRGB: { r: number; g: number; b: number };
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  setQueueOpen: (v: boolean) => void;
  toggleLyrics: () => void;
  setWindowState: (s: { maximized?: boolean; focused?: boolean }) => void;
  setAccent: (rgb: { r: number; g: number; b: number }) => void;
}

const persisted = getPersisted<{ sidebarCollapsed: boolean }>('ui', { sidebarCollapsed: false });

export const useUiStore = create<UIState>((set) => ({
  sidebarCollapsed: persisted.sidebarCollapsed,
  queueOpen: false,
  lyricsMode: false,
  windowMaximized: false,
  windowFocused: true,
  accentRGB: { r: 255, g: 106, b: 0 },

  toggleSidebar() {
    set((s) => {
      const next = !s.sidebarCollapsed;
      setPersisted('ui', { sidebarCollapsed: next });
      return { sidebarCollapsed: next };
    });
  },
  setSidebarCollapsed(v) {
    setPersisted('ui', { sidebarCollapsed: v });
    set({ sidebarCollapsed: v });
  },
  setQueueOpen(v) {
    set({ queueOpen: v });
  },
  toggleLyrics() {
    set((s) => ({ lyricsMode: !s.lyricsMode }));
  },
  setWindowState(s) {
    set((state) => ({
      windowMaximized: s.maximized ?? state.windowMaximized,
      windowFocused: s.focused ?? state.windowFocused,
    }));
  },
  setAccent(rgb) {
    set({ accentRGB: rgb });
  },
}));
