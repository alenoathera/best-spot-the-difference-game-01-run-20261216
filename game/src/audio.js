/**
 * Procedural Web Audio synthesizer for observatory feedback sounds.
 * Produces chimes, clicks, error thuds, and completion arpeggios
 * without any external audio files or network requests.
 */

const PENTATONIC_RATIOS = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  isMuted() {
    return this.muted;
  }

  ensureContext() {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration, type = 'sine', gainPeak = 0.14, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playFind(streak = 1) {
    const idx = Math.min(PENTATONIC_RATIOS.length - 1, Math.max(0, streak - 1));
    const base = 440 * PENTATONIC_RATIOS[idx];
    this.playTone(base, 0.18, 'triangle', 0.15, 0);
    this.playTone(base * 1.5, 0.24, 'sine', 0.1, 0.055);
  }

  playMiss() {
    this.playTone(155, 0.14, 'sawtooth', 0.09, 0);
    this.playTone(118, 0.2, 'triangle', 0.11, 0.05);
  }

  playHint() {
    this.playTone(587.33, 0.22, 'sine', 0.12, 0);
    this.playTone(880, 0.28, 'sine', 0.09, 0.09);
  }

  playMagnifier(active) {
    this.playTone(active ? 660 : 495, 0.09, 'triangle', 0.09, 0);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.28, 'triangle', 0.13, i * 0.085);
    });
  }

  playTimeout() {
    const notes = [329.63, 293.66, 246.94];
    notes.forEach((n, i) => {
      this.playTone(n, 0.24, 'sine', 0.11, i * 0.12);
    });
  }
}
