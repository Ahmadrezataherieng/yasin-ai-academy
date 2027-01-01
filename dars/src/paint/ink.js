// A drawing with the finger as short text: a list of strokes, each one letter
// for the colour and two letters for every point on a sheet of 64 x 64.
const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
export const GRID = 64;
const STROKES = 60;

export const code = ([x, y]) => ABC[x] + ABC[y];
export const decode = (text) => Array.from({ length: text.length >> 1 }, (_, i) => [ABC.indexOf(text[i * 2]), ABC.indexOf(text[i * 2 + 1])]);

/** More points for the last stroke, or (fresh) a new stroke. Returns the same list if nothing fits. */
export function add(list, color, points, fresh, max) {
  if (typeof points !== 'string' || !/^([\w-]{2}){1,80}$/.test(points) || list.join('').length + points.length >= max) return list;
  if (!fresh && list.length) return [...list.slice(0, -1), list.at(-1) + points];
  return list.length < STROKES ? [...list, color + points] : list;
}
export const undo = (list) => list.slice(0, -1);

/** Draws all strokes as smooth lines into a square. `ink`: one colour for everything. */
export function strokes(g, list, colors, x, y, size, width = 2.1, ink) {
  const u = size / GRID;
  g.save();
  g.translate(x, y);
  g.lineCap = g.lineJoin = 'round';
  g.lineWidth = width * u;
  for (const s of list) {
    const p = decode(s.slice(1)).map(([a, b]) => [(a + 0.5) * u, (b + 0.5) * u]);
    g.strokeStyle = ink ?? colors[+s[0]] ?? colors[0];
    g.beginPath();
    g.moveTo(...p[0]);
    if (p.length < 3) g.lineTo(p.at(-1)[0] + 0.01, p.at(-1)[1]);
    else {
      for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
      g.lineTo(...p.at(-1));
    }
    g.stroke();
  }
  g.restore();
}
