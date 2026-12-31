// A real, small painter. It is a diffusion model: a network that has learned
// one thing only, to say what is hidden under the snow (noise) of a drawing.
// Given nothing but snow and a word, it "finds" a new drawing in it.
import { TABLE, BYTES, DRAWINGS } from './weights.js';

export const SIZE = 32;
const DOTS = SIZE * SIZE;
const NO_WORD = 8;

const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
let net;
function load() {
  if (net) return net;
  const all = new Int8Array(bytes(BYTES).buffer);
  let at = 0;
  net = {};
  for (const [name, shape, scale] of TABLE) {
    const n = shape.reduce((a, b) => a * b, 1);
    net[name] = Object.assign(Float32Array.from(all.subarray(at, at + n), (v) => v * scale), { shape });
    at += n;
  }
  return net;
}

// ---- the network; pictures are height * width * channels ----
function conv(x, h, c, K, B) {
  const [k, , , o] = K.shape;
  const p = k >> 1;
  const y = new Float32Array(h * h * o);
  for (let i = 0; i < h; i++) for (let j = 0; j < h; j++) {
    const q = (i * h + j) * o;
    for (let n = 0; n < o; n++) y[q + n] = B[n];
    for (let a = 0; a < k; a++) {
      const I = i + a - p;
      if (I < 0 || I >= h) continue;
      for (let b = 0; b < k; b++) {
        const J = j + b - p;
        if (J < 0 || J >= h) continue;
        const s = (I * h + J) * c;
        const t = (a * k + b) * c * o;
        // four numbers at a time: twice as quick
        let m = 0;
        for (; m + 3 < c; m += 4) {
          const [v0, v1, v2, v3] = [x[s + m], x[s + m + 1], x[s + m + 2], x[s + m + 3]];
          const r0 = t + m * o;
          const r1 = r0 + o;
          const r2 = r1 + o;
          const r3 = r2 + o;
          for (let n = 0; n < o; n++) y[q + n] += v0 * K[r0 + n] + v1 * K[r1 + n] + v2 * K[r2 + n] + v3 * K[r3 + n];
        }
        for (; m < c; m++) {
          const v = x[s + m];
          const r = t + m * o;
          for (let n = 0; n < o; n++) y[q + n] += v * K[r + n];
        }
      }
    }
  }
  return y;
}
const silu = (a) => {
  for (let i = 0; i < a.length; i++) a[i] /= 1 + Math.exp(-a[i]);
  return a;
};
const level = (a) => {
  let m = 0;
  let v = 0;
  for (const q of a) m += q;
  m /= a.length;
  for (const q of a) v += (q - m) ** 2;
  v = 1 / Math.sqrt(v / a.length + 1e-5);
  for (let i = 0; i < a.length; i++) a[i] = (a[i] - m) * v;
  return a;
};
function dense(x, W, B) {
  const o = B.length;
  const y = Float32Array.from(B);
  for (let i = 0; i < x.length; i++) for (let j = 0; j < o; j++) y[j] += x[i] * W[i * o + j];
  return y;
}
function block(P, n, x, h, c, e) {
  const o = P[`${n}aw`].shape[3];
  const y = silu(level(conv(x, h, c, P[`${n}aw`], P[`${n}ab`])));
  const t = dense(e, P[`${n}ew`], P[`${n}eb`]);
  for (let i = 0; i < y.length; i++) y[i] += t[i % o];
  const z = silu(level(conv(y, h, o, P[`${n}cw`], P[`${n}cb`])));
  const r = P[`${n}sw`] ? conv(x, h, c, P[`${n}sw`], P[`${n}sb`]) : x;
  for (let i = 0; i < z.length; i++) z[i] += r[i];
  return z;
}
function half(x, h, c) {
  const H = h / 2;
  const y = new Float32Array(H * H * c);
  for (let i = 0; i < h; i++) for (let j = 0; j < h; j++) for (let m = 0; m < c; m++) y[((i >> 1) * H + (j >> 1)) * c + m] += x[(i * h + j) * c + m] / 4;
  return y;
}
/** Twice as big, with the older picture `b` beside it. */
function twice(x, h, c, b, d) {
  const H = h * 2;
  const o = c + d;
  const y = new Float32Array(H * H * o);
  for (let i = 0; i < H; i++) for (let j = 0; j < H; j++) {
    const q = (i * H + j) * o;
    const r = ((i >> 1) * h + (j >> 1)) * c;
    const s = (i * H + j) * d;
    for (let m = 0; m < c; m++) y[q + m] = x[r + m];
    for (let m = 0; m < d; m++) y[q + c + m] = b[s + m];
  }
  return y;
}
function think(P, x, t, word) {
  const s = new Float32Array(32);
  for (let i = 0; i < 16; i++) {
    const f = Math.exp((-Math.log(1e4) * i) / 16) * t;
    s[i] = Math.sin(f);
    s[16 + i] = Math.cos(f);
  }
  let e = dense(s, P.t1w, P.t1b);
  for (let i = 0; i < 64; i++) e[i] += P.ce[word * 64 + i];
  e = silu(e);
  const [A, B, C] = [16, 32, 64];
  const a = block(P, 'd1', conv(x, 32, 1, P.inw, P.inb), 32, A, e);
  const b = block(P, 'd2', half(a, 32, A), 16, A, e);
  const c = block(P, 'd3', half(b, 16, B), 8, B, e);
  const m = block(P, 'm', half(c, 8, C), 4, C, e);
  let u = block(P, 'u3', twice(m, 4, C, c, C), 8, C + C, e);
  u = block(P, 'u2', twice(u, 8, B, b, B), 16, B + B, e);
  u = block(P, 'u1', twice(u, 16, A, a, A), 32, A + A, e);
  return conv(u, 32, A, P.outw, P.outb);
}

// ---- snow ----
const left = (t) => Math.cos(((t / 1000 + 0.008) / 1.008) * (Math.PI / 2)) ** 2; // how much of the drawing is left
/** The same snow for the same number, on every device. */
export function snow(seed) {
  let x = (Math.imul(seed + 1, 0x9e3779b1) ^ 0x5bd1e995) >>> 0;
  const rnd = () => {
    x = (x + 0x6d2b79f5) >>> 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  return Float32Array.from({ length: DOTS }, () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()));
}
/** A drawing with snow on it. t = 0 (clean) to 1000 (nothing but snow). */
export function cover(x, t, seed) {
  const n = snow(seed);
  const [a, b] = [Math.sqrt(left(t)), Math.sqrt(1 - left(t))];
  return x.map((v, i) => a * v + b * n[i]);
}

/** One look: takes the snow from level t down to t2. Returns [new picture, what it believes is underneath].
 * `shares`: how much each word counts, together 1. */
export function wipe(x, t, t2, words, obey = 2.5, shares = words.map(() => 1 / words.length)) {
  const P = load();
  const all = words.map((w) => think(P, x, t, w));
  const none = think(P, x, t, NO_WORD);
  const [A, B] = [left(t), left(t2)];
  const [a, b, a2, b2] = [Math.sqrt(A), Math.sqrt(1 - A), Math.sqrt(B), Math.sqrt(1 - B)];
  const next = new Float32Array(DOTS);
  const guess = new Float32Array(DOTS);
  for (let i = 0; i < DOTS; i++) {
    const said = all.length ? all.reduce((s, v, k) => s + v[i] * shares[k], 0) : none[i];
    const v = none[i] + obey * (said - none[i]);
    guess[i] = Math.max(-1, Math.min(1, a * x[i] - b * v));
    next[i] = a2 * guess[i] + (b2 * (x[i] - a * guess[i])) / b;
  }
  return [next, guess];
}

export const START = 995; // almost only snow
export const FROM_SKETCH = 760; // a sketch under much snow
/** The plan of a painting: levels from start to clean. */
export const plan = (steps, from = START) => Array.from({ length: steps + 1 }, (_, i) => from * (1 - i / steps));
export function paint(words, seed, steps, sketch, each) {
  const from = sketch ? FROM_SKETCH : START;
  const levels = plan(steps, from);
  let x = sketch ? cover(sketch, from, seed) : snow(seed);
  let guess = x;
  for (let i = 0; i < steps; i++) {
    [x, guess] = wipe(x, levels[i], levels[i + 1], words);
    each?.(i + 1, x, guess);
  }
  return guess;
}

// ---- drawings ----
const drawn = [];
/** A real drawing by a person, as the painter sees it: -1 paper, 1 ink. */
export function drawing(i) {
  return (drawn[i] ??= frame28(bytes(DRAWINGS[i]), 255));
}
function frame28(dots, full) {
  const y = new Float32Array(DOTS).fill(-1);
  for (let i = 0; i < 784; i++) y[(Math.floor(i / 28) + 2) * SIZE + (i % 28) + 2] = (dots[i] / full) * 2 - 1;
  return y;
}
/** 28 rows of 28 bits (a sketch from a finger) for the painter. */
export const fromInk = (rows) => frame28(Array.from({ length: 784 }, (_, i) => (rows[Math.floor(i / 28)] >> (27 - (i % 28))) & 1), 1);
