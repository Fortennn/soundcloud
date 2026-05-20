import { AnimatePresence, motion, Reorder } from 'framer-motion';
import { X, ListMusic, Trash2 } from 'lucide-react';
import { useEffect } from 'react';
import { useUiStore } from '@/store/ui';
import { usePlayerStore } from '@/store/player';
import { Avatar } from '@/components/primitives/Avatar';
import { formatMs } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { SPRING_SOFT } from '@/lib/utils/easings';

export function QueueDrawer() {
  const open = useUiStore((s) => s.queueOpen);
  const setOpen = useUiStore((s) => s.setQueueOpen);
  const queue = usePlayerStore((s) => s.queue);
  const idx = usePlayerStore((s) => s.queueIndex);
  const play = usePlayerStore((s) => s.play);
  const remove = usePlayerStore((s) => s.removeFromQueue);
  const clear = usePlayerStore((s) => s.clearQueue);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={SPRING_SOFT}
            className="glass-strong fixed right-0 top-0 z-50 flex h-full w-[400px] flex-col border-l border-white/10"
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <div className="flex items-center gap-2">
                <ListMusic size={16} className="text-flame-400" />
                <h3 className="text-sm font-semibold text-mist-50">Queue</h3>
                <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-mist-300">
                  {queue.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clear}
                  className="grid h-7 w-7 place-items-center rounded-md text-mist-300 hover:bg-white/5 hover:text-mist-50"
                  aria-label="Clear queue"
                >
                  <Trash2 size={14} />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="grid h-7 w-7 place-items-center rounded-md text-mist-300 hover:bg-white/5 hover:text-mist-50"
                  aria-label="Close queue"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
              {queue.length === 0 ? (
                <p className="px-2 py-12 text-center text-sm text-mist-300">Your queue is empty.</p>
              ) : (
                <Reorder.Group axis="y" values={queue} onReorder={() => {}}>
                  {queue.map((t, i) => (
                    <Reorder.Item key={t.id} value={t} dragListener={false}>
                      <motion.button
                        layout
                        onClick={() => void play(t, queue)}
                        whileHover={{ x: 2 }}
                        transition={SPRING_SOFT}
                        className={cn(
                          'group relative flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left',
                          i === idx
                            ? 'bg-gradient-to-r from-flame-500/15 to-transparent text-mist-50 ring-1 ring-flame-500/30'
                            : 'text-mist-200 hover:bg-white/[0.04]',
                        )}
                      >
                        <span
                          className={cn(
                            'w-5 text-right text-[11px] tabular-nums',
                            i === idx ? 'text-flame-400' : 'text-mist-400',
                          )}
                        >
                          {i + 1}
                        </span>
                        <Avatar src={t.artwork_url} size={36} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium">{t.title}</span>
                          <span className="block truncate text-[11px] text-mist-300">
                            {t.user.username}
                          </span>
                        </span>
                        <span className="text-[10px] text-mist-400 tabular-nums">{formatMs(t.duration)}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            remove(t.id);
                          }}
                          className="grid h-6 w-6 place-items-center rounded-md text-mist-400 opacity-0 transition-opacity hover:bg-white/10 hover:text-mist-50 group-hover:opacity-100"
                        >
                          <X size={12} />
                        </button>
                      </motion.button>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
