// The real sums behind the lessons on learning and seeing. Pure: every window gets the same answer.
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
export const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

/** Groups without names: k centres, as many rounds as asked. The first centres lie far apart. */
export function kmeans(points, k, rounds) {
  const centres = [points[0]];
  while (centres.length < k) centres.push(points.reduce((best, p) => (near(p, centres).d > near(best, centres).d ? p : best)));
  let who = points.map((p) => near(p, centres).i);
  for (let r = 1; r < rounds; r++) {
    for (let c = 0; c < k; c++) {
      const own = points.filter((_, i) => who[i] === c);
      if (own.length) centres[c] = own[0].map((_, d) => mean(own.map((p) => p[d])));
    }
    who = points.map((p) => near(p, centres).i);
  }
  return who;
}
export const near = (p, list) => list.reduce((best, q, i) => (dist(p, q) < best.d ? { i, d: dist(p, q) } : best), { i: -1, d: Infinity });

/** Logistic regression from zero; items are [features, 0 or 1]. Gives back "how sure is it a 1?". */
export function learnLine(items, rounds = 600, rate = 0.6) {
  const w = items[0][0].map(() => 0);
  let b = 0;
  const ask = (x) => 1 / (1 + Math.exp(-(b + x.reduce((s, v, i) => s + v * w[i], 0))));
  for (let r = 0; r < rounds; r++) {
    const g = w.map(() => 0);
    let gb = 0;
    for (const [x, y] of items) {
      const e = ask(x) - y;
      x.forEach((v, i) => (g[i] += e * v));
      gb += e;
    }
    w.forEach((_, i) => (w[i] -= (rate * g[i]) / items.length));
    b -= (rate * gb) / items.length;
  }
  return ask;
}

/** The curve of this degree that misses the points least (least squares, x is scaled to -1..1). */
export function fitCurve(points, degree, from = 0, to = 10) {
  const s = (x) => (2 * (x - from)) / (to - from) - 1;
  const n = degree + 1;
  const m = Array.from({ length: n }, (_, r) => Array.from({ length: n + 1 }, (_, c) => points.reduce((a, [x, y]) => a + s(x) ** r * (c < n ? s(x) ** c : y), 0)));
  for (let i = 0; i < n; i++) {
    const p = m.slice(i).reduce((best, row, k) => (Math.abs(row[i]) > Math.abs(m[best][i]) ? i + k : best), i);
    [m[i], m[p]] = [m[p], m[i]];
    for (let r = 0; r < n; r++) if (r !== i) { const f = m[r][i] / m[i][i]; for (let c = i; c <= n; c++) m[r][c] -= f * m[i][c]; }
  }
  const k = m.map((row, i) => row[n] / row[i]);
  return (x) => k.reduce((a, c, i) => a + c * s(x) ** i, 0);
}
/** By how much a curve is wrong on average. */
export const missOf = (curve, points) => mean(points.map(([x, y]) => Math.abs(curve(x) - y)));

// ---- pictures as tables of numbers, 0 = black, 255 = white ----
const inside = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
/** A cat's face on n x n dots, moved to the right by `dx` dots. */
export function cat(n, dx = 0) {
  return Array.from({ length: n * n }, (_, i) => {
    const x = ((i % n) + 0.5 - dx) / n;
    const y = (Math.floor(i / n) + 0.5) / n;
    const m = Math.abs(x - 0.5);
    if (inside(m, y, 0.13, 0.52, 0.03, 0.065)) return 10;
    if (inside(m, y, 0.13, 0.52, 0.07, 0.075)) return 235;
    if (inside(m, y, 0, 0.66, 0.045, 0.03)) return 50;
    if (n > 30 && m > 0.17 && m < 0.45 && Math.min(Math.abs(y - 0.68 - (m - 0.17) * 0.1), Math.abs(y - 0.74 - (m - 0.17) * 0.25)) < 0.014) return 30;
    if (inside(m, y, 0.06, 0.73, 0.075, 0.055)) return 215;
    const ear = y > 0.13 && y < 0.45 && y - 0.08 > Math.abs(m - 0.25) * 1.75;
    if (ear && y - 0.19 > Math.abs(m - 0.25) * 2.1 && y < 0.36) return 175;
    if (inside(m, y, 0, 0.58, 0.35, 0.31) || ear) return y < 0.38 && m < 0.1 && Math.floor(m * 26) % 2 === 0 ? 70 : 120;
    return 245;
  });
}
export const FILTERS = {
  side: { name: 'لبه‌های کناری', k: [-1, 0, 1, -1, 0, 1, -1, 0, 1] },
  flat: { name: 'لبه‌های بالا و پایین', k: [-1, -1, -1, 0, 0, 0, 1, 1, 1] },
  all: { name: 'همه‌ی لبه‌ها', k: [-1, -1, -1, -1, 8, -1, -1, -1, -1] },
  soft: { name: 'محو', k: [1, 1, 1, 1, 1, 1, 1, 1, 1], by: 9 },
};
/** Nine dots and nine weights around (x, y); beyond the border the picture goes on. */
export const patch = (img, n, x, y) => Array.from({ length: 9 }, (_, i) => img[Math.min(n - 1, Math.max(0, y + Math.floor(i / 3) - 1)) * n + Math.min(n - 1, Math.max(0, x + (i % 3) - 1))]);
export const sumAt = (img, n, x, y, { k, by = 1 }) => patch(img, n, x, y).reduce((s, v, i) => s + v * k[i], 0) / by;
/** What the filter makes of the picture: edges are bright on black, soft stays a picture. */
export const filtered = (img, n, f) => img.map((_, i) => Math.min(255, Math.abs(sumAt(img, n, i % n, Math.floor(i / n), f)) / (f.by ? 1 : 2.2)));

/** How much a drawing (12 x 12, 0 or 1) looks like two eyes above a mouth, 0..100. */
export const FACE = (() => {
  const t = Array(144).fill(0);
  for (const [x, y] of [[3, 4], [8, 4], [3, 8], [4, 9], [5, 9], [6, 9], [7, 9], [8, 8]]) t[y * 12 + x] = 1;
  return t;
})();
const blur = (img) => img.map((_, i) => { const p = patch(img, 12, i % 12, Math.floor(i / 12)); return (p[4] * 4 + (p[1] + p[3] + p[5] + p[7]) * 2 + p[0] + p[2] + p[6] + p[8]) / 16; });
export function faceScore(ink) {
  if (!ink.some(Boolean)) return 0;
  const centre = (v) => { const m = mean(v); return v.map((x) => x - m); };
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const a = centre(blur(ink));
  const b = centre(blur(FACE));
  const size = Math.sqrt(dot(a, a) * dot(b, b));
  return size < 1e-9 ? 0 : Math.round(Math.max(0, dot(a, b) / size) * 100);
}
