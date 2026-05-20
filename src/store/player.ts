import { create } from 'zustand';
import type { SCTrack } from '@/lib/api/types';
import { getEngine } from '@/lib/audio/engine';
import { getClient } from '@/lib/api/soundcloud';

type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

interface PlayerState {
  status: PlayerStatus;
  current: SCTrack | null;
  position: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: 'off' | 'one' | 'all';
  queue: SCTrack[];
  history: SCTrack[];
  queueIndex: number;
  fullscreen: boolean;

  /** Lazy listeners */
  _attached: boolean;
  attachEngine: () => void;

  play: (track: SCTrack, queue?: SCTrack[]) => Promise<void>;
  togglePlay: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  seek: (s: number) => void;
  next: () => Promise<void>;
  prev: () => Promise<void>;
  enqueue: (t: SCTrack) => void;
  enqueueNext: (t: SCTrack) => void;
  removeFromQueue: (id: number) => void;
  clearQueue: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  toggleFullscreen: () => void;
  setFullscreen: (v: boolean) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  status: 'idle',
  current: null,
  position: 0,
  duration: 0,
  volume: 0.8,
  muted: false,
  shuffle: false,
  repeat: 'off',
  queue: [],
  history: [],
  queueIndex: -1,
  fullscreen: false,
  _attached: false,

  attachEngine() {
    if (get()._attached) return;
    const engine = getEngine();
    engine.on('state', (s) => {
      set({
        status: s.status as PlayerStatus,
        position: s.position,
        duration: s.duration,
        volume: s.volume,
        muted: s.muted,
      });
    });
    engine.on('ended', () => {
      void get().next();
    });
    set({ _attached: true });
  },

  async play(track, queue) {
    const client = getClient();
    if (!client) return;
    get().attachEngine();
    const engine = getEngine();
    const newQueue = queue && queue.length ? queue : get().queue.length ? get().queue : [track];
    const idx = newQueue.findIndex((t) => t.id === track.id);
    set({
      current: track,
      queue: newQueue,
      queueIndex: idx >= 0 ? idx : 0,
      status: 'loading',
    });
    try {
      const url = await client.resolveStreamUrl(track);
      if (!url) {
        set({ status: 'error' });
        return;
      }
      await engine.play(url, track);
      set((state) => ({ history: [track, ...state.history.filter((h) => h.id !== track.id)].slice(0, 80) }));
    } catch (e) {
      console.error('Soundwave play error', e);
      set({ status: 'error' });
    }
  },

  togglePlay() {
    getEngine().toggle();
  },
  pause() {
    getEngine().pause();
  },
  resume() {
    getEngine().resume();
  },
  stop() {
    getEngine().stop();
    set({ current: null, status: 'idle', position: 0, duration: 0 });
  },
  seek(s) {
    getEngine().seek(s);
  },

  async next() {
    const { queue, queueIndex, repeat, shuffle, current } = get();
    if (repeat === 'one' && current) {
      await get().play(current, queue);
      return;
    }
    if (!queue.length) return;
    let nextIdx = queueIndex + 1;
    if (shuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    }
    if (nextIdx >= queue.length) {
      if (repeat === 'all') nextIdx = 0;
      else return;
    }
    const track = queue[nextIdx];
    if (!track) return;
    set({ queueIndex: nextIdx });
    await get().play(track, queue);
  },

  async prev() {
    const { queue, queueIndex, position } = get();
    if (position > 4) {
      getEngine().seek(0);
      return;
    }
    if (!queue.length) return;
    const prevIdx = Math.max(0, queueIndex - 1);
    const track = queue[prevIdx];
    if (!track) return;
    set({ queueIndex: prevIdx });
    await get().play(track, queue);
  },

  enqueue(t) {
    set((s) => ({ queue: s.queue.some((q) => q.id === t.id) ? s.queue : [...s.queue, t] }));
  },
  enqueueNext(t) {
    set((s) => {
      const filtered = s.queue.filter((q) => q.id !== t.id);
      const insertAt = Math.max(0, s.queueIndex + 1);
      filtered.splice(insertAt, 0, t);
      return { queue: filtered };
    });
  },
  removeFromQueue(id) {
    set((s) => ({ queue: s.queue.filter((t) => t.id !== id) }));
  },
  clearQueue() {
    set({ queue: [], queueIndex: -1 });
  },
  setVolume(v) {
    getEngine().setVolume(v);
  },
  toggleMute() {
    const { muted } = get();
    getEngine().setMuted(!muted);
  },
  toggleShuffle() {
    set((s) => ({ shuffle: !s.shuffle }));
  },
  cycleRepeat() {
    set((s) => ({
      repeat: s.repeat === 'off' ? 'all' : s.repeat === 'all' ? 'one' : 'off',
    }));
  },
  toggleFullscreen() {
    set((s) => ({ fullscreen: !s.fullscreen }));
  },
  setFullscreen(v) {
    set({ fullscreen: v });
  },
}));
