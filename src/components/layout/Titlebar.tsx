import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Minus, Square, X, Circle, Maximize2, Pin, PinOff, PictureInPicture2 } from 'lucide-react';
import { desktop } from '@/lib/desktop/bridge';
import { useUiStore } from '@/store/ui';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/utils/cn';
import { Tooltip } from '@/components/primitives/Tooltip';

interface TitlebarProps {
  mode?: 'main' | 'mini';
}

export function Titlebar({ mode = 'main' }: TitlebarProps) {
  const [platform, setPlatform] = useState<string>('linux');
  const [pinned, setPinned] = useState(false);
  const user = useAuthStore((s) => s.user);
  const setWindowState = useUiStore((s) => s.setWindowState);

  useEffect(() => {
    desktop.meta().then((m) => setPlatform(m.platform));
    return desktop.window.onState((s) => setWindowState(s));
  }, [setWindowState]);

  const isMac = platform === 'darwin';

  return (
    <header
      className={cn(
        'draggable relative z-30 flex h-[38px] w-full items-center justify-between gap-2 px-3',
        'bg-gradient-to-b from-white/[0.04] to-transparent border-b border-white/[0.04]',
      )}
    >
      <div className="flex items-center gap-2">
        {!isMac && (
          <motion.div
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="no-drag flex items-center gap-2"
          >
            <div className="relative h-5 w-5">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-flame-400 to-flame-600 shadow-neon" />
              <div className="absolute inset-[3px] rounded-full bg-ink-950" />
              <div className="absolute inset-[6px] rounded-full bg-gradient-to-br from-flame-400 to-flame-600" />
            </div>
            <span className="text-[12px] font-semibold tracking-[0.18em] text-mist-50">
              SOUNDWAVE
            </span>
          </motion.div>
        )}
        {isMac && <div className="w-[72px]" />}
        {mode === 'main' && user && (
          <span className="ml-3 hidden text-[11px] uppercase tracking-[0.2em] text-mist-300 md:inline">
            · {user.username}
          </span>
        )}
      </div>

      {mode === 'main' && (
        <div className="no-drag pointer-events-auto flex items-center gap-1">
          <Tooltip label="Mini player">
            <button
              aria-label="Mini player"
              onClick={() => desktop.window.openMiniPlayer()}
              className="grid h-7 w-7 place-items-center rounded-md text-mist-200 hover:bg-white/5 hover:text-mist-50"
            >
              <PictureInPicture2 size={14} />
            </button>
          </Tooltip>
          <Tooltip label={pinned ? 'Unpin' : 'Always on top'}>
            <button
              aria-label="Toggle always on top"
              onClick={() => {
                desktop.window.setAlwaysOnTop(!pinned);
                setPinned((v) => !v);
              }}
              className={cn(
                'grid h-7 w-7 place-items-center rounded-md hover:bg-white/5',
                pinned ? 'text-flame-400' : 'text-mist-200 hover:text-mist-50',
              )}
            >
              {pinned ? <Pin size={14} /> : <PinOff size={14} />}
            </button>
          </Tooltip>
        </div>
      )}

      <div className="no-drag flex items-center gap-0.5">
        {isMac ? (
          <span className="text-[10px] tracking-[0.2em] text-mist-300">v0.1</span>
        ) : (
          <>
            <WindowButton onClick={() => desktop.window.minimize()} label="Minimize">
              <Minus size={14} />
            </WindowButton>
            <WindowButton onClick={() => desktop.window.maximize()} label="Maximize">
              <Square size={11} />
            </WindowButton>
            <WindowButton onClick={() => desktop.window.close()} label="Close" close>
              <X size={14} />
            </WindowButton>
          </>
        )}
      </div>
    </header>
  );
}

function WindowButton({
  onClick,
  children,
  label,
  close,
}: {
  onClick: () => void;
  children: React.ReactNode;
  label: string;
  close?: boolean;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className={cn(
        'grid h-7 w-9 place-items-center rounded-md text-mist-200 transition-colors',
        close ? 'hover:bg-red-500/80 hover:text-white' : 'hover:bg-white/10 hover:text-mist-50',
      )}
    >
      {children}
    </button>
  );
}

export function MacStubTitle() {
  // a tiny dot row mimic for non-Mac fallback dev viewing
  return (
    <div className="flex items-center gap-2">
      <Circle size={10} className="text-red-500" />
      <Circle size={10} className="text-yellow-500" />
      <Circle size={10} className="text-green-500" />
    </div>
  );
}

export function FullscreenHint() {
  return (
    <div className="no-drag absolute right-3 top-1.5">
      <Tooltip label="Fullscreen">
        <button
          aria-label="Toggle fullscreen"
          onClick={() => desktop.window.toggleFullscreen()}
          className="grid h-7 w-7 place-items-center rounded-md text-mist-200 hover:bg-white/5"
        >
          <Maximize2 size={14} />
        </button>
      </Tooltip>
    </div>
  );
}
