// A small network that learns whatever Yasin shows it: numbers in, helpers, one
// answer per name. Real back-propagation, nothing is made up.
import { seeded, see, unpack } from '../ai/mind.js';

const HELPERS = 24;
export class Net {
  constructor(inputs, answers, rnd) {
    const start = (n, size) => Float32Array.from({ length: n }, () => (rnd() + rnd() - 1) * size);
    Object.assign(this, { inputs, answers, a: start(inputs * HELPERS, 1.6 / Math.sqrt(inputs)), ab: new Float32Array(HELPERS), b: start(HELPERS * answers, 0.8), bb: new Float32Array(answers) });
  }
  run(x) {
    const h = Float32Array.from(this.ab);
    for (let i = 0; i < x.length; i++) if (x[i]) for (let k = 0; k < HELPERS; k++) h[k] += x[i] * this.a[i * HELPERS + k];
    for (let k = 0; k < HELPERS; k++) h[k] = Math.tanh(h[k]);
    const y = Array.from(this.bb);
    for (let k = 0; k < HELPERS; k++) for (let o = 0; o < this.answers; o++) y[o] += h[k] * this.b[k * this.answers + o];
    const top = Math.max(...y);
    const e = y.map((v) => Math.exp(v - top));
    const all = e.reduce((s, v) => s + v, 0);
    return { h, p: e.map((v) => v / all) };
  }
  /** One example; gives back how wrong it was. */
  learn(x, kind, rate) {
    const { h, p } = this.run(x);
    for (let k = 0; k < HELPERS; k++) {
      let back = 0;
      for (let o = 0; o < this.answers; o++) {
        const d = p[o] - (o === kind);
        back += d * this.b[k * this.answers + o];
        this.b[k * this.answers + o] -= rate * d * h[k];
      }
      back *= 1 - h[k] * h[k];
      for (let i = 0; i < x.length; i++) if (x[i]) this.a[i * HELPERS + k] -= rate * back * x[i];
      this.ab[k] -= rate * back;
    }
    for (let o = 0; o < this.answers; o++) this.bb[o] -= rate * (p[o] - (o === kind));
    return -Math.log(Math.max(1e-6, p[kind]));
  }
}

// ---- what the network sees ----
/** A drawing is kept as 67 letters (see ai/mind.js). */
export const seeDrawing = (text, rnd) => see(unpack(text), rnd);
export const CAM = 16;
/** A photo is kept as 16 x 16 x 3 numbers; while it learns it is moved, mirrored and lit differently. */
export function seePhoto(rgb, rnd) {
  const out = new Float32Array(CAM * CAM * 3);
  const [dx, dy, light, turn] = rnd ? [Math.round((rnd() - 0.5) * 3), Math.round((rnd() - 0.5) * 3), (rnd() - 0.5) * 0.3, rnd() < 0.5] : [0, 0, 0, false];
  const hold = (v) => Math.min(CAM - 1, Math.max(0, v));
  for (let y = 0; y < CAM; y++) for (let x = 0; x < CAM; x++) {
    const from = (hold(y + dy) * CAM + hold((turn ? CAM - 1 - x : x) + dx)) * 3;
    for (let c = 0; c < 3; c++) out[(y * CAM + x) * 3 + c] = (rgb[from + c] / 255 - 0.5 + light) * 1.4;
  }
  return out;
}

/** A training that goes on in small bites, so that one can watch. groups: for every name its examples. */
export class Training {
  constructor(groups, look, seed = 7) {
    this.rnd = seeded(seed);
    Object.assign(this, { groups, look, done: 0, curve: [] });
    this.net = new Net(look(groups[0][0]).length, groups.length, this.rnd);
    this.steps = Math.min(2600, 500 + groups.flat().length * 45);
    this.rate = look === seePhoto ? 0.02 : 0.06;
  }
  get ready() {
    return this.done >= this.steps;
  }
  bite(n) {
    let wrong = 0;
    const many = Math.min(n, this.steps - this.done);
    for (let i = 0; i < many; i++, this.done++) {
      const kind = this.done % this.groups.length;
      const list = this.groups[kind];
      wrong += this.net.learn(this.look(list[Math.floor(this.done / this.groups.length) % list.length], this.rnd), kind, this.rate * (1 - (0.85 * this.done) / this.steps));
    }
    if (many) this.curve.push(wrong / many);
    return this;
  }
}

/** An honest mark: a second network learns without every fourth example and is asked about exactly those. */
export function exam(groups, look) {
  if (groups.some((g) => g.length < 4)) return null;
  const t = new Training(groups.map((g) => g.filter((_, i) => i % 4 !== 3)), look, 11);
  while (!t.ready) t.bite(500);
  let [right, all] = [0, 0];
  groups.forEach((g, kind) => g.forEach((x, i) => {
    if (i % 4 !== 3) return;
    const { p } = t.net.run(look(x));
    all++;
    if (p.indexOf(Math.max(...p)) === kind) right++;
  }));
  return { right, all };
}
