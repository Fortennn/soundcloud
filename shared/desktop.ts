/**
 * Shape of the desktop bridge exposed by `electron/preload.ts` via
 * `contextBridge.exposeInMainWorld('desktop', ...)`.
 *
 * This lives in `shared/` so both the main / preload process AND the renderer
 * (src/) can import it without crossing tsconfig project boundaries.
 */

export type Unsub = () => void;

export interface DesktopMeta {
  platform: NodeJS.Platform | 'web';
  arch: string;
  version: string;
  name: string;
  isDev: boolean;
}

export interface DesktopBridge {
  meta: () => Promise<DesktopMeta>;
  window: {
    minimize: () => Promise<void>;
    maximize: () => Promise<void>;
    close: () => Promise<void>;
    toggleFullscreen: () => Promise<void>;
    openMiniPlayer: () => Promise<void>;
    setAlwaysOnTop: (flag: boolean) => Promise<void>;
    onState: (cb: (state: Record<string, boolean>) => void) => Unsub;
  };
  theme: {
    get: () => Promise<{
      shouldUseDarkColors: boolean;
      themeSource: 'system' | 'light' | 'dark';
    }>;
    set: (source: 'system' | 'light' | 'dark') => Promise<void>;
  };
  shell: { openExternal: (url: string) => Promise<boolean> };
  notify: (payload: { title: string; body?: string; silent?: boolean }) => Promise<boolean>;
  presence: { update: (payload: Record<string, unknown>) => Promise<void> };
  media: {
    onToggle: (cb: () => void) => Unsub;
    onNext: (cb: () => void) => Unsub;
    onPrevious: (cb: () => void) => Unsub;
    onStop: (cb: () => void) => Unsub;
  };
}
