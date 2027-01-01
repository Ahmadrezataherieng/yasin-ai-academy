// Pictures on the easel: snow, drawings, and the wall of the attic.
import { SIZE } from './mind.js';
import { texture } from '../ai/art.js';

export const EDGE = 640; // dots of the canvas on the easel
export const PAPER = '#fbf6ea';
export const DARK = '#2c1c3d';
export const canvas = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const [PR, PG, PB] = rgb(PAPER);

const tiny = canvas(SIZE);
const soft = canvas(384);
/** Numbers as they are: every dot a small square. */
export function squares(g, x, ink = DARK, size = EDGE) {
  const t = tiny.getContext('2d', { willReadFrequently: true });
  const img = t.createImageData(SIZE, SIZE);
  const [r, b, c] = rgb(ink);
  for (let i = 0; i < x.length; i++) {
    const v = Math.max(0, Math.min(1, (x[i] + 1) / 2));
    img.data.set([PR + (r - PR) * v, PG + (b - PG) * v, PB + (c - PB) * v, 255], i * 4);
  }
  t.putImageData(img, 0, 0);
  g.imageSmoothingEnabled = false;
  g.drawImage(tiny, 0, 0, size, size);
  g.imageSmoothingEnabled = true;
}
/** The same numbers as a soft line of ink. `sharp` 0 = as blurred as the painter means it. */
export function lines(g, x, ink = DARK, size = EDGE, sharp = 1) {
  const t = tiny.getContext('2d', { willReadFrequently: true });
  const img = t.createImageData(SIZE, SIZE);
  const [r, b, c] = rgb(ink);
  for (let i = 0; i < x.length; i++) img.data.set([r, b, c, 255 * Math.max(0, Math.min(1, (x[i] + 1) / 2))], i * 4);
  t.putImageData(img, 0, 0);
  const s = soft.getContext('2d', { willReadFrequently: true });
  s.clearRect(0, 0, 384, 384);
  s.imageSmoothingQuality = 'high';
  s.drawImage(tiny, 0, 0, 384, 384);
  if (sharp) {
    const dots = s.getImageData(0, 0, 384, 384);
    for (let i = 0; i < dots.data.length; i += 4) {
      const a = dots.data[i + 3] / 255;
      const v = Math.max(0, Math.min(1, (a - 0.4) * 3.6));
      dots.data[i] = r;
      dots.data[i + 1] = b;
      dots.data[i + 2] = c;
      dots.data[i + 3] = 255 * (a * (1 - sharp) + v * sharp);
    }
    s.putImageData(dots, 0, 0);
  }
  g.drawImage(soft, 0, 0, size, size);
}
export function paper(g, size = EDGE) {
  g.fillStyle = PAPER;
  g.fillRect(0, 0, size, size);
}
export function write(g, text, x, y, size, color = DARK, width = EDGE - 60) {
  g.fillStyle = color;
  g.font = `400 ${size}px Lalezar, Vazirmatn, Tahoma`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.direction = 'rtl';
  g.fillText(text, x, y, width);
}

/** The wall of the attic by day: planks, a window to the snow, shelves with paint. */
export function wall() {
  const c = canvas(2048, 1536); // 24 x 18 units, middle at (0, 0.2)
  const g = c.getContext('2d');
  const u = 2048 / 24;
  const X = (x) => (x + 12) * u;
  const Y = (y) => (9.2 - y) * u;
  const rnd = (i, k) => {
    const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let i = 0; i < 26; i++) {
    const v = 0.85 + rnd(i, 1) * 0.3;
    g.fillStyle = `rgb(${200 * v}, ${176 * v}, ${236 * v})`;
    g.fillRect(i * 79, 0, 77, 1536);
    g.strokeStyle = 'rgba(120, 88, 170, .22)';
    g.lineWidth = 2;
    for (let k = 0; k < 4; k++) g.beginPath(), g.moveTo(i * 79 + 12 + k * 17, 0), g.bezierCurveTo(i * 79 + 30 * rnd(i, k), 500, i * 79 + 70 * rnd(k, i), 900, i * 79 + 14 + k * 16, 1536), g.stroke();
    g.fillStyle = '#a98fd0';
    g.fillRect(i * 79 + 77, 0, 3, 1536);
  }
  // window
  const [x, y, w, h] = [X(-5.3), Y(5.15), 2.75 * u, 4.1 * u];
  const arch = (d) => (g.beginPath(), g.moveTo(x - d, y + h + d), g.lineTo(x - d, y + w / 2), g.arc(x + w / 2, y + w / 2, w / 2 + d, Math.PI, 0), g.lineTo(x + w + d, y + h + d), g.closePath());
  g.fillStyle = '#ffffff';
  arch(18), g.fill();
  g.save();
  arch(0), g.clip();
  const sky = g.createLinearGradient(0, y, 0, y + h);
  [[0, '#4aa8f5'], [0.6, '#a8dcff'], [1, '#eef9ff']].forEach(([at, color]) => sky.addColorStop(at, color));
  g.fillStyle = sky;
  g.fillRect(x, y, w, h);
  g.fillStyle = '#ffd94a';
  g.beginPath(), g.arc(x + w * 0.68, y + h * 0.2, 24, 0, 7), g.fill();
  for (const [base, color, k] of [[0.68, '#9cc6ee', 1], [0.8, '#ffffff', 2]]) {
    g.fillStyle = color;
    g.beginPath(), g.moveTo(x, y + h);
    for (let i = 0; i <= w; i += 6) g.lineTo(x + i, y + h * base - Math.sin(i * 0.017 * k + k * 2) * 22);
    g.lineTo(x + w, y + h), g.fill();
  }
  for (const [a, b, s] of [[0.18, 0.86, 1], [0.6, 0.9, 1.25]]) {
    const [p, q] = [x + w * a, y + h * b];
    g.fillStyle = '#d9694f';
    g.fillRect(p, q - 26 * s, 44 * s, 30 * s);
    g.fillStyle = '#fff';
    g.beginPath(), g.moveTo(p - 7 * s, q - 24 * s), g.lineTo(p + 22 * s, q - 50 * s), g.lineTo(p + 51 * s, q - 24 * s), g.fill();
    g.fillStyle = '#ffcf6a';
    g.fillRect(p + 15 * s, q - 19 * s, 13 * s, 13 * s);
  }
  g.restore();
  // shelf with jars, right of the easel
  g.fillStyle = '#ffffff';
  g.fillRect(X(4.9), Y(3.2), 6 * u, 16);
  ['#e5644e', '#ffc04d', '#4fb3a5', '#8f8bd8', '#f08aa8', '#7ec8f0'].forEach((color, i) => {
    g.fillStyle = '#efe6d6';
    g.fillRect(X(5.1 + i * 0.75), Y(3.95), 44, 0.75 * u);
    g.fillStyle = color;
    g.fillRect(X(5.1 + i * 0.75), Y(3.65), 44, 0.45 * u);
  });
  return Object.assign(texture(c), { window: { x: -5.3, y: 1.05, w: 2.75, h: 4.1 } });
}
