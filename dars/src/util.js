export const fa = (n, digits = 0) => Number(n).toLocaleString('fa-IR', { maximumFractionDigits: digits });
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** 18_300_000_000 -> «۱۸٫۳ میلیارد» */
export function big(n) {
  if (n >= 1e12) return `${fa(n / 1e12, 1)} هزار میلیارد`;
  if (n >= 1e9) return `${fa(n / 1e9, n < 1e10 ? 1 : 0)} میلیارد`;
  if (n >= 1e6) return `${fa(n / 1e6, 0)} میلیون`;
  if (n >= 1e4) return `${fa(n / 1e3)} هزار`;
  return fa(n);
}

/** Really counts how many sums this device does in one second. */
export function measureRate() {
  let sum = 0;
  let done = 0;
  const start = performance.now();
  let now = start;
  while (now - start < 120) {
    for (let i = 0; i < 2_000_000; i++) sum = (sum + i) | 0;
    done += 2_000_000;
    now = performance.now();
  }
  measureRate.keep = sum;
  return Math.round((done / (now - start)) * 1000);
}

const LATIN = ['qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,.'];
const PERSIAN = ['ضصثقفغعهخحجچ', 'شسیبلاتنمکگ', 'ظطزرذدپو.'];
const EXTRA = { '[': 47, ']': 48, ';': 51, "'": 52, ',': 54, '.': 55, ' ': 44 };

/** The number a USB keyboard really sends for the key with this letter (HID usage). */
export function keyCode(ch) {
  let latin = String(ch).toLowerCase();
  PERSIAN.forEach((row, r) => {
    const i = [...row].indexOf(ch);
    if (i >= 0) latin = LATIN[r][i];
  });
  if (/^[a-z]$/.test(latin)) return latin.charCodeAt(0) - 93;
  if (/^[1-9]$/.test(latin)) return +latin + 29;
  const persian = '۰۱۲۳۴۵۶۷۸۹'.indexOf(ch);
  if (latin === '0' || persian === 0) return 39;
  if (persian > 0) return persian + 29;
  return EXTRA[latin] ?? 11;
}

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
      off: () => this.tone(340, 0.9, { to: 32, type: 'sawtooth', gain: 0.1 }),
      thud: () => (this.tone(150, 0.3, { to: 45, gain: 0.3 }), this.tone(700, 0.05, { type: 'square', gain: 0.03 })),
      on: () => this.tone(90, 0.9, { to: 440, type: 'triangle', gain: 0.1 }),
      open: () => [0, 0.12, 0.24, 0.36].forEach((d) => this.tone(1300 + d * 900, 0.05, { delay: d, type: 'square', gain: 0.04 })),
    };
    s[name]?.();
  }
}
