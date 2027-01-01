// Two minds that really learn, without any drawing: a small network (backpropagation) and a robot in a maze (Q-learning).

/** Two numbers in, `hidden` cells in the middle, one answer from 0 to 1. Without middle cells it is one single cell. */
export class Net {
  constructor(hidden, random = Math.random) {
    this.hidden = hidden;
    const r = () => (random() * 2 - 1) * 1.2;
    const n = hidden || 2;
    this.w = Array.from({ length: hidden }, () => [r(), r(), r()]); // from sugar, from heat, own push
    this.v = Array.from({ length: n + 1 }, r);
    this.m = null;
    this.t = 0;
  }
  think(x, y) {
    const h = this.hidden ? this.w.map(([a, b, c]) => Math.tanh(a * x + b * y + c)) : [x, y];
    const z = h.reduce((s, q, i) => s + q * this.v[i], this.v[h.length]);
    return { h, out: 1 / (1 + Math.exp(-z)) };
  }
  /** Mean error and, for every weight, which way makes it worse. Points are [x, y, 0 | 1]. */
  slope(points) {
    const dw = this.w.map(() => [0, 0, 0]);
    const dv = this.v.map(() => 0);
    let loss = 0;
    for (const [x, y, want] of points) {
      const { h, out } = this.think(x, y);
      loss -= Math.log(Math.max(1e-9, want ? out : 1 - out));
      const e = out - want; // the error, going backwards from here
      h.forEach((q, i) => {
        dv[i] += e * q;
        if (!this.hidden) return;
        const back = e * this.v[i] * (1 - q * q);
        dw[i][0] += back * x;
        dw[i][1] += back * y;
        dw[i][2] += back;
      });
      dv[h.length] += e;
    }
    const n = points.length || 1;
    return { loss: loss / n, dw: dw.map((r) => r.map((g) => g / n)), dv: dv.map((g) => g / n) };
  }
  /** One small step for all weights (Adam). Gives back the error before the step. */
  learn(points, rate = 0.06) {
    const { loss, dw, dv } = this.slope(points);
    const g = [...dw.flat(), ...dv];
    this.m ??= g.map(() => [0, 0]);
    this.t++;
    const go = g.map((d, i) => {
      const m = this.m[i];
      m[0] = 0.9 * m[0] + 0.1 * d;
      m[1] = 0.999 * m[1] + 0.001 * d * d;
      return (rate * (m[0] / (1 - 0.9 ** this.t))) / (Math.sqrt(m[1] / (1 - 0.999 ** this.t)) + 1e-8);
    });
    this.w = this.w.map((r, i) => r.map((q, k) => q - go[i * 3 + k]));
    this.v = this.v.map((q, i) => q - go[this.w.length * 3 + i]);
    return loss;
  }
  wrong(points) {
    return points.filter(([x, y, want]) => this.think(x, y).out > 0.5 !== !!want).length;
  }
}

// The maze: a text of N x N letters. '.' free, '#' wall, 'x' trap, 'a' apple (1 point), 'T' treasure (10 points), 'S' start.
export const N = 7;
export const WAYS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left
export const PRIZE = { a: 1, T: 10, x: -10 };

export const after = (map, at, way) => {
  const x = (at % N) + WAYS[way][0];
  const y = Math.floor(at / N) + WAYS[way][1];
  const to = y * N + x;
  return x < 0 || y < 0 || x >= N || y >= N || map[to] === '#' ? at : to;
};

/** Can the treasure be reached at all, without a trap? */
export function reachable(map) {
  const seen = new Set([map.indexOf('S')]);
  for (const at of seen) {
    if (map[at] === 'T') return true;
    if (map[at] === 'a') continue;
    for (let w = 0; w < 4; w++) {
      const to = after(map, at, w);
      if (map[to] !== 'x') seen.add(to);
    }
  }
  return false;
}

export class Walker {
  constructor(map, random = Math.random) {
    this.map = map;
    this.random = random;
    this.q = Array.from({ length: N * N }, () => [0, 0, 0, 0]);
    this.start();
  }
  start() {
    this.at = this.map.indexOf('S');
    this.steps = 0;
    this.end = '';
  }
  best(at) {
    const top = Math.max(...this.q[at]);
    const ways = [0, 1, 2, 3].filter((w) => this.q[at][w] > top - 1e-9);
    return ways[Math.floor(this.random() * ways.length)];
  }
  /** One step. `curious` = how often (0 to 1) he tries something at random; `learn` = may he remember it? */
  step(curious, learn = true) {
    const way = this.random() < curious ? Math.floor(this.random() * 4) : this.best(this.at);
    const to = after(this.map, this.at, way);
    const prize = PRIZE[this.map[to]] ?? 0;
    // worth of a step = what I get now + 90 % of the best I can get from there
    if (learn) this.q[this.at][way] += 0.6 * (prize + (prize ? 0 : 0.9 * Math.max(...this.q[to])) - this.q[this.at][way]);
    this.at = to;
    this.steps++;
    if (prize) this.end = this.map[to];
    else if (this.steps >= 200) this.end = 'lost';
    return to;
  }
  round(curious, learn = true) {
    this.start();
    while (!this.end) this.step(curious, learn);
    return this.end;
  }
}
