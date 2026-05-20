import type { DesktopBridge } from '@shared/desktop';

const noop = () => {};
const asyncNoop = async () => undefined;

/**
 * Stub bridge used when the renderer is not running inside Electron
 * (e.g. during `vite preview`, tests, or Storybook). Keeps the surface
 * identical so consumers don't need to null-check everywhere.
 */
const stub: DesktopBridge = {
  meta: async () => ({
    platform: 'web' as NodeJS.Platform,
    arch: 'web',
    version: '0.0.0',
    name: 'Soundwave Web',
    isDev: true,
  }),
  window: {
    minimize: asyncNoop,
    maximize: asyncNoop,
    close: asyncNoop,
    toggleFullscreen: asyncNoop,
    openMiniPlayer: asyncNoop,
    setAlwaysOnTop: asyncNoop,
    onState: () => noop,
  },
  theme: {
    get: async () => ({ shouldUseDarkColors: true, themeSource: 'dark' as const }),
    set: asyncNoop,
  },
  shell: { openExternal: async (url: string) => window.open(url, '_blank') !== null },
  notify: async () => false,
  presence: { update: asyncNoop },
  media: {
    onToggle: () => noop,
    onNext: () => noop,
    onPrevious: () => noop,
    onStop: () => noop,
  },
};

export const desktop: DesktopBridge =
  typeof window !== 'undefined' && (window as any).desktop ? (window as any).desktop : stub;

export const inElectron =
  typeof window !== 'undefined' && (window as any).desktop !== undefined;
