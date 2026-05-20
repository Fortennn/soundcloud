import type { SCTrack } from '@/lib/api/types';

export type AudioEngineState = {
  status: 'idle' | 'loading' | 'playing' | 'paused' | 'error';
  position: number;
  duration: number;
  volume: number;
  muted: boolean;
};

export type AudioEngineEvents = {
  state: AudioEngineState;
  ended: undefined;
  error: { message: string };
};

type Listener<T> = (value: T) => void;

/**
 * AudioEngine
 * -----------
 * Wraps an HTMLAudioElement + WebAudio AnalyserNode for the entire app.
 *
 * - Single instance lives for the lifetime of the renderer.
 * - Renderer-side stores subscribe via `on('state', …)`.
 * - Visualizers read `getFrequencyData()` directly on each rAF tick to keep
 *   React state minimal.
 */
export class AudioEngine {
  private el: HTMLAudioElement;
  private ctx: AudioContext | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private gain: GainNode | null = null;
  private state: AudioEngineState = {
    status: 'idle',
    position: 0,
    duration: 0,
    volume: 0.8,
    muted: false,
  };
  private listeners = new Map<keyof AudioEngineEvents, Set<Listener<any>>>();
  private freqData: Uint8Array<ArrayBuffer>;
  private timeData: Uint8Array<ArrayBuffer>;
  private rafId: number | null = null;
  private currentTrack: SCTrack | null = null;

  constructor() {
    this.el = new Audio();
    this.el.crossOrigin = 'anonymous';
    this.el.preload = 'auto';
    this.el.volume = this.state.volume;
    this.freqData = new Uint8Array(new ArrayBuffer(1024));
    this.timeData = new Uint8Array(new ArrayBuffer(1024));

    this.el.addEventListener('loadedmetadata', () => {
      this.patch({ duration: this.el.duration || 0 });
    });
    this.el.addEventListener('play', () => this.patch({ status: 'playing' }));
    this.el.addEventListener('pause', () => {
      if (!this.el.ended) this.patch({ status: 'paused' });
    });
    this.el.addEventListener('waiting', () => this.patch({ status: 'loading' }));
    this.el.addEventListener('playing', () => this.patch({ status: 'playing' }));
    this.el.addEventListener('ended', () => {
      this.patch({ status: 'idle', position: 0 });
      this.emit('ended', undefined);
    });
    this.el.addEventListener('error', () => {
      const message = this.el.error?.message ?? 'Unknown audio error';
      this.patch({ status: 'error' });
      this.emit('error', { message });
    });

    this.tick = this.tick.bind(this);
    this.rafId = requestAnimationFrame(this.tick);
  }

  /** Lazily-build WebAudio graph: HTMLAudio -> Gain -> Analyser -> Destination. */
  private ensureGraph() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.source = this.ctx.createMediaElementSource(this.el);
    this.gain = this.ctx.createGain();
    this.gain.gain.value = this.state.volume;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.82;
    this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    this.timeData = new Uint8Array(new ArrayBuffer(this.analyser.fftSize));
    this.source.connect(this.gain);
    this.gain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  private tick() {
    if (this.analyser) {
      this.analyser.getByteFrequencyData(this.freqData);
      this.analyser.getByteTimeDomainData(this.timeData);
    }
    if (this.state.status === 'playing') {
      const pos = this.el.currentTime;
      if (Math.abs(pos - this.state.position) > 0.05) {
        this.patch({ position: pos });
      }
    }
    this.rafId = requestAnimationFrame(this.tick);
  }

  private patch(p: Partial<AudioEngineState>) {
    this.state = { ...this.state, ...p };
    this.emit('state', this.state);
  }

  on<K extends keyof AudioEngineEvents>(event: K, fn: Listener<AudioEngineEvents[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(fn);
    if (event === 'state') fn(this.state as AudioEngineEvents[K]);
    return () => set!.delete(fn);
  }

  private emit<K extends keyof AudioEngineEvents>(event: K, value: AudioEngineEvents[K]) {
    const set = this.listeners.get(event);
    if (!set) return;
    set.forEach((fn) => fn(value));
  }

  getState(): AudioEngineState {
    return this.state;
  }

  getFrequencyData(): Uint8Array<ArrayBuffer> {
    return this.freqData;
  }

  getTimeDomainData(): Uint8Array<ArrayBuffer> {
    return this.timeData;
  }

  getCurrentTrack(): SCTrack | null {
    return this.currentTrack;
  }

  async play(url: string, track?: SCTrack | null) {
    this.ensureGraph();
    if (this.ctx?.state === 'suspended') await this.ctx.resume();
    this.currentTrack = track ?? null;
    this.patch({ status: 'loading', position: 0, duration: 0 });
    this.el.src = url;
    try {
      await this.el.play();
    } catch (err) {
      this.patch({ status: 'error' });
      this.emit('error', { message: (err as Error).message });
    }
  }

  pause() {
    if (!this.el.paused) this.el.pause();
  }

  resume() {
    if (this.el.paused) this.el.play().catch(() => {});
  }

  toggle() {
    if (this.el.paused) this.resume();
    else this.pause();
  }

  stop() {
    this.el.pause();
    this.el.removeAttribute('src');
    this.el.load();
    this.currentTrack = null;
    this.patch({ status: 'idle', position: 0, duration: 0 });
  }

  seek(seconds: number) {
    if (!Number.isFinite(seconds)) return;
    this.el.currentTime = Math.max(0, Math.min(seconds, this.el.duration || seconds));
    this.patch({ position: this.el.currentTime });
  }

  setVolume(v: number) {
    const clamped = Math.max(0, Math.min(1, v));
    this.el.volume = clamped;
    if (this.gain) this.gain.gain.value = clamped;
    this.patch({ volume: clamped });
  }

  setMuted(m: boolean) {
    this.el.muted = m;
    this.patch({ muted: m });
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.listeners.clear();
    this.el.pause();
  }
}

let engine: AudioEngine | null = null;
export function getEngine(): AudioEngine {
  if (!engine) engine = new AudioEngine();
  return engine;
}
