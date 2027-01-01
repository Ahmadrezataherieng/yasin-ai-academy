// The brain that really learns Yasin's own signs. Nothing is prepared: every
// device trains it from the same drawings and the same seed, so all of them
// get the same brain, also the phone of a friend who opens the link.
import { BOX, KINDS_IN_BOX } from './drawings.js';

export const SIDE = 28; // dots of the big sheet
export const SMALL = 20; // dots of a kept example
export const NONE = 3; // the fourth answer: "none of them"

export function seeded(seed) {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5; x >>>= 0;
    return x / 2 ** 32;
  };
}

/** A drawing is 28 numbers, one per row, one bit per dot (highest bit = left). */
export const dotAt = (rows, x, y) => (x < 0 || y < 0 || x >= SIDE || y >= SIDE ? 0 : (rows[y] >> (SIDE - 1 - x)) & 1);
export const isEmpty = (rows) => rows.every((r) => !r);

const store = atob(BOX);
const BYTES = (SIDE * SIDE) / 8;
export const IN_BOX = store.length / BYTES;
/** One of the real drawings in the box. */
export function fromBox(id) {
  const rows = Array(SIDE).fill(0);
  for (let i = 0; i < SIDE * SIDE; i++) if ((store.charCodeAt(id * BYTES + (i >> 3)) >> (7 - (i & 7))) & 1) rows[Math.floor(i / SIDE)] |= 1 << (SIDE - 1 - (i % SIDE));
  return rows;
}
export const boxed = (kind, i = 0) => fromBox(KINDS_IN_BOX.indexOf(kind) * 6 + i);

function bounds(rows) {
  let [left, right, top, bottom] = [SIDE, -1, SIDE, -1];
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) if (dotAt(rows, x, y)) {
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  return right < 0 ? null : { left, right, top, bottom, w: right - left + 1, h: bottom - top + 1 };
}

// ---- keeping an example: cut out, 20 x 20 dots, 67 letters ----
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const LONG = Math.ceil((SMALL * SMALL) / 6);
export function pack(rows) {
  const b = bounds(rows);
  if (!b) return 'A'.repeat(LONG);
  const size = Math.max(b.w, b.h, 8);
  const grid = new Uint8Array(SMALL * SMALL);
  const k = SMALL / size;
  const [ox, oy] = [b.left - (size - b.w) / 2, b.top - (size - b.h) / 2];
  for (let y = 0; y < SMALL; y++) for (let x = 0; x < SMALL; x++) grid[y * SMALL + x] = dotAt(rows, Math.floor(ox + (x + 0.5) / k), Math.floor(oy + (y + 0.5) / k));
  let text = '';
  for (let i = 0; i < LONG; i++) {
    let v = 0;
    for (let j = 0; j < 6; j++) v = v * 2 + (grid[i * 6 + j] ?? 0);
    text += ABC[v];
  }
  return text;
}
export const isPacked = (text) => typeof text === 'string' && text.length === LONG && [...text].every((c) => ABC.includes(c));
const opened = new Map();
export function unpack(text) {
  if (!opened.has(text)) {
    const rows = Array(SIDE).fill(0);
    const edge = (SIDE - SMALL) / 2;
    for (let i = 0; i < SMALL * SMALL; i++) {
      if ((ABC.indexOf(text[Math.floor(i / 6)]) >> (5 - (i % 6))) & 1) rows[edge + Math.floor(i / SMALL)] |= 1 << (SIDE - 1 - edge - (i % SMALL));
    }
    opened.set(text, rows);
  }
  return opened.get(text);
}

// ---- what the brain sees: 14 x 14 numbers ----
export const N = 14;
/** `rnd` shakes it a little: nobody draws the same thing twice in exactly the same way. */
export function see(rows, rnd) {
  const b = bounds(rows);
  const out = new Float32Array(N * N);
  if (!b) return out;
  const size = Math.max(b.w, b.h, 9) / (N - 1);
  const turn = rnd ? (rnd() - 0.5) * 0.6 : 0;
  const [zx, zy] = rnd ? [size * (0.88 + rnd() * 0.34), size * (0.88 + rnd() * 0.34)] : [size, size];
  const [c, s] = [1 - (turn * turn) / 2, turn]; // small angles, and the same numbers in every browser
  const cx = (b.left + b.right) / 2 + (rnd ? (rnd() - 0.5) * 3 : 0);
  const cy = (b.top + b.bottom) / 2 + (rnd ? (rnd() - 0.5) * 3 : 0);
  const pen = rnd ? 0.7 + rnd() * 1.3 : 1;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let sum = 0;
    for (let q = 0; q < 9; q++) {
      const u = i - (N - 1) / 2 + (((q % 3) - 1) / 3) * pen;
      const v = j - (N - 1) / 2 + ((Math.floor(q / 3) - 1) / 3) * pen;
      sum += dotAt(rows, Math.round(cx + u * c * zx - v * s * zx), Math.round(cy + u * s * zy + v * c * zy));
    }
    out[j * N + i] = Math.min(1, sum / 4);
  }
  return out;
}

// ---- the brain: 196 dots -> 20 helpers -> 4 answers ----
export const HELPERS = 20;
export const KNOBS = N * N * HELPERS + HELPERS + HELPERS * 4 + 4;
class Net {
  constructor(rnd) {
    const start = (n, size) => Float32Array.from({ length: n }, () => (rnd() + rnd() - 1) * size);
    this.a = start(N * N * HELPERS, 0.12);
    this.ab = new Float32Array(HELPERS);
    this.b = start(HELPERS * 4, 0.9);
    this.bb = new Float32Array(4);
  }
  copy() {
    const twin = Object.create(Net.prototype);
    for (const key of ['a', 'ab', 'b', 'bb']) twin[key] = this[key].slice();
    return twin;
  }
  /** `many`: how many answers it may give, 3, or 4 with "none of them". */
  run(x, many) {
    const h = Float32Array.from(this.ab);
    for (let i = 0; i < x.length; i++) if (x[i]) for (let k = 0; k < HELPERS; k++) h[k] += x[i] * this.a[i * HELPERS + k];
    for (let k = 0; k < HELPERS; k++) h[k] /= 1 + Math.abs(h[k]);
    const y = Array.from(this.bb.subarray(0, many));
    for (let k = 0; k < HELPERS; k++) for (let o = 0; o < many; o++) y[o] += h[k] * this.b[k * 4 + o];
    const top = Math.max(...y);
    const e = y.map((v) => Math.exp(v - top));
    const all = e.reduce((s, v) => s + v, 0);
    return { h, p: e.map((v) => v / all) };
  }
  learn(x, kind, rate, many) {
    const { h, p } = this.run(x, many);
    const d = p.map((v, o) => v - (o === kind));
    for (let k = 0; k < HELPERS; k++) {
      let back = 0;
      for (let o = 0; o < many; o++) {
        back += d[o] * this.b[k * 4 + o];
        this.b[k * 4 + o] -= rate * d[o] * h[k];
      }
      back *= (1 - Math.abs(h[k])) ** 2;
      for (let i = 0; i < x.length; i++) if (x[i]) this.a[i * HELPERS + k] -= rate * back * x[i];
      this.ab[k] -= rate * back;
    }
    for (let o = 0; o < many; o++) this.bb[o] -= rate * d[o];
  }
}

const alike = (x, y) => {
  let [xy, xx, yy] = [0, 0, 0];
  for (let i = 0; i < x.length; i++) (xy += x[i] * y[i]), (xx += x[i] * x[i]), (yy += y[i] * y[i]);
  return xy / Math.sqrt(xx * yy || 1);
};

export const FILM = 24; // looks at the brain while it learns
const brains = new Map();
/**
 * list: kept examples, each one digit (0..2 = his signs, 3 = none of them) and
 * 67 letters. box: the real drawings of other people count as "none of them",
 * except those that look like one of his signs.
 */
export function brain(list, box = false) {
  const key = `${box}|${list.join()}`;
  if (!brains.has(key)) {
    const rnd = seeded(21);
    const net = new Net(rnd);
    const kinds = [[], [], [], []];
    for (const text of list) kinds[+text[0]].push(unpack(text.slice(1)));
    if (box) {
      const own = kinds.slice(0, 3).flat().map((rows) => see(rows));
      for (let i = 0; i < IN_BOX; i++) {
        const x = see(unpack(pack(fromBox(i))));
        if (own.every((y) => alike(x, y) < 0.72)) kinds[NONE].push(fromBox(i));
      }
    }
    const used = [0, 1, 2, 3].filter((k) => kinds[k].length);
    const many = kinds[NONE].length ? 4 : 3;
    const film = [];
    const steps = list.length ? (box ? 2600 : 700 + list.length * 40) : 0;
    const at = [0, 0, 0, 0];
    for (let i = 0; i < steps; i++) {
      if (i % Math.ceil(steps / FILM) === 0) film.push({ net: net.copy(), i });
      const turn = box && i % 5 > 2 ? NONE : used[i % used.length]; // the big box gets a bigger share
      const rows = kinds[turn][at[turn]++ % kinds[turn].length];
      net.learn(see(rows, rnd), turn, 0.07 * (1 - (0.85 * i) / steps), many);
    }
    brains.set(key, { net, many, film, box: box ? kinds[NONE].length - list.filter((t) => +t[0] === NONE).length : 0 });
    if (brains.size > 8) brains.delete(brains.keys().next().value);
  }
  return brains.get(key);
}

/** What it says about a drawing: how sure for each answer, and the best one. */
export function guess({ net, many }, rows) {
  const { p, h } = net.run(see(unpack(pack(rows))), many);
  return { p, h, best: p.indexOf(Math.max(...p)) };
}
