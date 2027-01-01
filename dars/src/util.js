export const fa = (n, digits = 0) => Number(n).toLocaleString('fa-IR', { maximumFractionDigits: digits });
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Short sounds made in code. */
export class Sound {
  on = true;
  start() {
    this.ctx ??= new (window.AudioContext ?? window.webkitAudioContext)();
    this.ctx.resume?.();
  }
  tone(freq, time = 0.12, { type = 'sine', to = freq, gain = 0.14, delay = 0 } = {}) {
    if (!this.on || this.ctx?.state !== 'running') return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(to, t + time);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + time);
    o.connect(g).connect(this.ctx.destination);
    o.start(t);
    o.stop(t + time + 0.02);
  }
  /** Longer sounds: `build(ctx, out)` plugs its nodes into `out`. */
  make(build) {
    if (!this.on || this.ctx?.state !== 'running') return null;
    const out = this.ctx.createGain();
    out.connect(this.ctx.destination);
    build(this.ctx, out);
    return out;
  }
  play(name) {
    const s = {
      click: () => this.tone(1900, 0.03, { type: 'square', gain: 0.05 }),
      brush: () => this.tone(900 + Math.random() * 500, 0.12, { to: 300, type: 'triangle', gain: 0.035 }),
      hop: () => this.tone(420, 0.16, { to: 760, type: 'triangle' }),
      good: () => [523, 659, 784].forEach((f, i) => this.tone(f, 0.22, { delay: i * 0.08, type: 'triangle' })),
      bad: () => this.tone(210, 0.28, { to: 130, type: 'sawtooth', gain: 0.06 }),
      beep: () => this.tone(980, 0.35, { type: 'square', gain: 0.07 }),
      off: () => this.tone(340, 0.9, { to: 32, type: 'sawtooth', gain: 0.1 }),
      thud: () => (this.tone(150, 0.3, { to: 45, gain: 0.3 }), this.tone(700, 0.05, { type: 'square', gain: 0.03 })),
      on: () => this.tone(90, 0.9, { to: 440, type: 'triangle', gain: 0.1 }),
      tick: () => this.tone(700 + Math.random() * 900, 0.05, { type: 'triangle', gain: 0.05 }),
      zap: () => (this.tone(240, 0.38, { to: 1500, type: 'sawtooth', gain: 0.05 }), this.tone(1800, 0.3, { to: 300, type: 'triangle', gain: 0.1, delay: 0.3 })),
      off1: () => this.tone(300, 0.3, { to: 180, type: 'triangle', gain: 0.12 }),
      open: () => [0, 0.12, 0.24, 0.36].forEach((d) => this.tone(1300 + d * 900, 0.05, { delay: d, type: 'square', gain: 0.04 })),
    };
    s[name]?.();
  }
}
