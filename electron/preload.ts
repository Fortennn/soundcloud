import { contextBridge, ipcRenderer } from 'electron';
import type { DesktopBridge, Unsub } from '../shared/desktop';

const desktop: DesktopBridge = {
  meta: () => ipcRenderer.invoke('app:meta'),

  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    toggleFullscreen: () => ipcRenderer.invoke('window:fullscreen'),
    openMiniPlayer: () => ipcRenderer.invoke('window:open-mini-player'),
    setAlwaysOnTop: (flag: boolean) => ipcRenderer.invoke('window:set-always-on-top', flag),
    onState: (cb: (state: Record<string, boolean>) => void): Unsub => {
      const handler = (_e: unknown, payload: Record<string, boolean>) => cb(payload);
      ipcRenderer.on('window:state', handler);
      return () => ipcRenderer.removeListener('window:state', handler);
    },
  },

  theme: {
    get: () => ipcRenderer.invoke('theme:get'),
    set: (source: 'system' | 'light' | 'dark') => ipcRenderer.invoke('theme:set', source),
  },

  shell: {
    openExternal: (url: string) => ipcRenderer.invoke('shell:open-external', url),
  },

  notify: (payload: { title: string; body?: string; silent?: boolean }) =>
    ipcRenderer.invoke('notify:show', payload),

  presence: {
    update: (payload: Record<string, unknown>) => ipcRenderer.invoke('presence:update', payload),
  },

  media: {
    onToggle: (cb: () => void): Unsub => {
      const handler = () => cb();
      ipcRenderer.on('media:toggle', handler);
      return () => ipcRenderer.removeListener('media:toggle', handler);
    },
    onNext: (cb: () => void): Unsub => {
      const handler = () => cb();
      ipcRenderer.on('media:next', handler);
      return () => ipcRenderer.removeListener('media:next', handler);
    },
    onPrevious: (cb: () => void): Unsub => {
      const handler = () => cb();
      ipcRenderer.on('media:previous', handler);
      return () => ipcRenderer.removeListener('media:previous', handler);
    },
    onStop: (cb: () => void): Unsub => {
      const handler = () => cb();
      ipcRenderer.on('media:stop', handler);
      return () => ipcRenderer.removeListener('media:stop', handler);
    },
  },
};

contextBridge.exposeInMainWorld('desktop', desktop);
