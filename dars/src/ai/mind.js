// The machine that really learns. Every device calculates it by itself; the
// random numbers come from a seed, so all devices get the same brain.
import { CAT, APPLE, FISH } from './drawings.js';

export const SIDE = 28;
const PER_KIND = 200;
const EXAM_PER_KIND = 20;
const BYTES = (SIDE * SIDE) / 8;

function seeded(seed) {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5; x >>>= 0;
    return x / 2 ** 32;
  };
}

/** Drawing 0..599: 28 numbers, one per row, one bit per dot (highest bit = left). */
const store = [CAT, APPLE, FISH].map((text) => atob(text));
export const kindOf = (id) => Math.floor(id / PER_KIND);
const cache = new Map();
export function drawing(id) {
  if (!cache.has(id)) {
    const text = store[kindOf(id)];
    const at = (id % PER_KIND) * BYTES;
    const rows = Array(SIDE).fill(0);
    for (let i = 0; i < SIDE * SIDE; i++) if ((text.charCodeAt(at + (i >> 3)) >> (7 - (i & 7))) & 1) rows[Math.floor(i / SIDE)] |= 1 << (SIDE - 1 - (i % SIDE));
    cache.set(id, rows);
  }
  return cache.get(id);
}
export const dotAt = (rows, x, y) => (x < 0 || y < 0 || x >= SIDE || y >= SIDE ? 0 : (rows[y] >> (SIDE - 1 - x)) & 1);

function box(rows) {
  let [left, right, top, bottom, ink] = [SIDE, -1, SIDE, -1, 0];
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) if (dotAt(rows, x, y)) {
    ink++;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  return ink ? { left, right, top, bottom, ink, w: right - left + 1, h: bottom - top + 1 } : null;
}

/** What the machine sees: the drawing moved to the middle, 14 x 14 grey numbers. `rnd` shakes it a little. */
const N = 14;
export function see(rows, rnd) {
  const b = box(rows);
  const out = new Float32Array(N * N);
  if (!b) return out;
  const size = Math.max(b.w, b.h, 9) / (N - 1);
  const turn = rnd ? (rnd() - 0.5) * 0.4 : 0;
  const zoom = size * (rnd ? 0.92 + rnd() * 0.24 : 1);
  const [c, s] = [Math.cos(turn) * zoom, Math.sin(turn) * zoom];
  const cx = (b.left + b.right) / 2 + (rnd ? (rnd() - 0.5) * 2.4 : 0);
  const cy = (b.top + b.bottom) / 2 + (rnd ? (rnd() - 0.5) * 2.4 : 0);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let sum = 0;
    for (let q = 0; q < 9; q++) {
      const u = i - (N - 1) / 2 + ((q % 3) - 1) / 3;
      const v = j - (N - 1) / 2 + (Math.floor(q / 3) - 1) / 3;
      sum += dotAt(rows, Math.round(cx + u * c - v * s), Math.round(cy + u * s + v * c));
    }
    out[j * N + i] = Math.min(1, sum / 5);
  }
  return out;
}

/** A small network: 196 dots -> 20 helpers -> 3 answers. */
const HELPERS = 20;
class Net {
  constructor(rnd) {
    const start = (n, size) => Float32Array.from({ length: n }, () => (rnd() + rnd() - 1) * size);
    this.a = start(N * N * HELPERS, 0.12);
    this.ab = new Float32Array(HELPERS);
    this.b = start(HELPERS * 3, 0.5);
    this.bb = new Float32Array(3);
  }
  run(x) {
    const h = Float32Array.from(this.ab);
    for (let i = 0; i < x.length; i++) if (x[i]) for (let k = 0; k < HELPERS; k++) h[k] += x[i] * this.a[i * HELPERS + k];
    for (let k = 0; k < HELPERS; k++) h[k] /= 1 + Math.abs(h[k]);
    const y = Float32Array.from(this.bb);
    for (let k = 0; k < HELPERS; k++) for (let o = 0; o < 3; o++) y[o] += h[k] * this.b[k * 3 + o];
    const top = Math.max(...y);
    const e = [...y].map((v) => Math.exp(v - top));
    const all = e[0] + e[1] + e[2];
    return { h, p: e.map((v) => v / all) };
  }
  learn(x, kind, rate) {
    const { h, p } = this.run(x);
    const d = p.map((v, o) => v - (o === kind));
    for (let k = 0; k < HELPERS; k++) {
      let back = 0;
      for (let o = 0; o < 3; o++) {
        back += d[o] * this.b[k * 3 + o];
        this.b[k * 3 + o] -= rate * d[o] * h[k];
      }
      back *= (1 - Math.abs(h[k])) ** 2;
      for (let i = 0; i < x.length; i++) if (x[i]) this.a[i * HELPERS + k] -= rate * back * x[i];
      this.ab[k] -= rate * back;
    }
    for (let o = 0; o < 3; o++) this.bb[o] -= rate * d[o];
  }
}

/** The six drawings the child names, the exam nobody has seen, and the rest. */
export const MINE = [13, 201, 400, 6, 409, 206];
export const EXAM = Array.from({ length: EXAM_PER_KIND * 3 }, (_, i) => (i % 3) * PER_KIND + PER_KIND - 1 - Math.floor(i / 3));
const REST = [];
for (let i = 0; i < PER_KIND - EXAM_PER_KIND; i++) for (let k = 0; k < 3; k++) if (!MINE.includes(k * PER_KIND + i)) REST.push(k * PER_KIND + i);
/** How many examples the machine may see. */
export const AMOUNTS = [0, 6, 60, 540];

const brains = new Map();
/**
 * labels: what the child said about MINE. prank: somebody swapped the names of
 * cats and fish. Nothing is prepared, it is learned here and now.
 */
export function brain(amount, labels, prank = false) {
  const key = `${amount}|${labels}|${prank}`;
  if (!brains.has(key)) {
    const rnd = seeded(21);
    const net = new Net(rnd);
    const lessons = [...MINE.map((id, i) => [id, labels[i]]).filter(([, k]) => k !== undefined), ...REST.map((id) => [id, prank ? 2 - kindOf(id) : kindOf(id)])].slice(0, amount);
    const steps = { 0: 0, 6: 180, 60: 900, 540: 5400 }[amount] ?? 0;
    for (let i = 0; i < steps && lessons.length; i++) {
      const [id, kind] = lessons[i % lessons.length];
      net.learn(see(drawing(id), rnd), kind, 0.06 * (1 - (0.8 * i) / steps));
    }
    const answers = EXAM.map((id) => guess(net, drawing(id)).best);
    brains.set(key, { net, answers, right: answers.filter((k, i) => k === kindOf(EXAM[i])).length });
    if (brains.size > 12) brains.delete(brains.keys().next().value);
  }
  return brains.get(key);
}
export function guess(net, rows) {
  const { p } = net.run(see(rows));
  return { p, best: p.indexOf(Math.max(...p)) };
}

// ---- without names: only two measurements, then heaps ----
export const PILE = Array.from({ length: 27 }, (_, i) => (i % 3) * PER_KIND + 104 + Math.floor(i / 3));
/** How wide it is and how much ink it has, both about -1..1. */
export const measure = (id) => {
  const b = box(drawing(id));
  return [Math.max(-1, Math.min(1, Math.log(b.w / b.h) / 1.05 - 0.18)), Math.max(-1, Math.min(1, (b.ink - 142) / 62))];
};
/** Heaps after `rounds` rounds: magnets move to the middle of their things (k-means). */
export function heaps(count, rounds) {
  const points = PILE.map(measure);
  let magnets = [[0.1, 0.9], [-0.2, -0.9], [0.9, 0.3], [-0.9, 0.3]].slice(0, count);
  let owner = [];
  const near = () => points.map((p) => {
    const d = magnets.map((m) => (p[0] - m[0]) ** 2 + (p[1] - m[1]) ** 2);
    return d.indexOf(Math.min(...d));
  });
  let moved = 0;
  for (let r = 0; r < rounds; r++) {
    const next = near();
    const same = next.every((k, i) => k === owner[i]);
    owner = next;
    if (same) break;
    moved = r + 1;
    magnets = magnets.map((m, k) => {
      const own = points.filter((_, i) => owner[i] === k);
      return own.length ? [0, 1].map((a) => own.reduce((s, p) => s + p[a], 0) / own.length) : m;
    });
  }
  return { points, magnets, owner, done: rounds > moved };
}

// ---- with a prize: one knob, and a robot that only hears how big its prize was ----
export const PRIZE_AT = [0.6, -0.6, 0.8, -0.8]; // where the star hangs, a new place every round; -1 = left post
export const prizeFor = (x, round) => Math.max(0, Math.round(100 - Math.max(0, Math.abs(x - PRIZE_AT[round % 4]) - 0.05) * 48));
export const TURNS = [0.05, 0.2, 1.1]; // how far the robot turns the knob for one try
/** The first `n` kicks. It tries a bit further; more prize: keep it, less: back and the other way. */
export function kicks(size, n, round) {
  const step = TURNS[size];
  const star = PRIZE_AT[round % 4];
  let best = star > 0 ? -0.8 : 0.8;
  let way = 1;
  const all = [];
  for (let i = 0; i < n; i++) {
    const top = prizeFor(best, round);
    const x = i && top < 100 ? Math.max(-1.3, Math.min(1.3, best + way * step)) : best;
    const prize = prizeFor(x, round);
    if (i && top < 100) {
      if (prize > top) best = x;
      else way = -way;
    }
    all.push({ x, prize });
  }
  return all;
}
