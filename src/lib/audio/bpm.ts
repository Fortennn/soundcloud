/**
 * Lightweight BPM detector that uses the analyser's frequency data over a
 * sliding window to estimate the dominant tempo. Not as accurate as
 * server-side analysis but more than enough to drive UI reactivity.
 */

export class BpmEstimator {
  private history: number[] = [];
  private lastBeatAt = 0;
  private threshold = 0.55;
  private intervals: number[] = [];

  push(energy: number, timeMs: number): { isBeat: boolean; bpm: number | null } {
    this.history.push(energy);
    if (this.history.length > 64) this.history.shift();
    const avg = this.history.reduce((a, b) => a + b, 0) / this.history.length;
    const max = Math.max(...this.history, 0.001);
    const norm = energy / max;
    let isBeat = false;
    if (norm > this.threshold && energy > avg * 1.25 && timeMs - this.lastBeatAt > 220) {
      isBeat = true;
      if (this.lastBeatAt) this.intervals.push(timeMs - this.lastBeatAt);
      if (this.intervals.length > 16) this.intervals.shift();
      this.lastBeatAt = timeMs;
    }
    const bpm = this.intervals.length >= 4 ? this.estimateBpm() : null;
    return { isBeat, bpm };
  }

  private estimateBpm(): number {
    const sorted = [...this.intervals].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    return Math.round(60000 / median);
  }

  reset() {
    this.history = [];
    this.intervals = [];
    this.lastBeatAt = 0;
  }
}
