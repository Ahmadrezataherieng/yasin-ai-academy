// Pictures on the easel: snow, drawings, the picture with four mistakes, the
// five situations, and the wall of the attic.
import { SIZE } from './mind.js';
import { brush, texture } from '../ai/art.js';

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

// ---- a birthday with four mistakes ----
export const SPOT_AT = [[108, 226, 62], [404, 88, 66], [386, 258, 52], [222, 210, 40]]; // x, y, radius in 512
function cat(g, x, y, s, third) {
  const { oval, poly, curve, eye } = brush(g);
  const at = (a, b) => [x + a * s, y + b * s];
  poly('#e9a14a', [at(-62, -30), at(-54, -92), at(-14, -58)]);
  poly('#e9a14a', [at(62, -30), at(54, -92), at(14, -58)]);
  if (third) poly('#e9a14a', [at(-22, -54), at(2, -112), at(24, -54)]);
  oval('#e9a14a', x, y + 104 * s, 66 * s, 70 * s);
  oval('#f0b263', x, y, 70 * s, 62 * s);
  eye(x - 26 * s, y - 8 * s, 11 * s);
  eye(x + 26 * s, y - 8 * s, 11 * s);
  poly('#d9707a', [at(-9, 12), at(9, 12), at(0, 22)]);
  curve(...at(0, 22), ...at(-10, 38), ...at(-22, 26), 5);
  curve(...at(0, 22), ...at(10, 38), ...at(22, 26), 5);
}
function kid(g, x, y, { hands = true, skin = '#f1c39c', hair = '#4a2d20', shirt = '#3f8f86' } = {}) {
  const { oval, curve, shape, eye } = brush(g);
  shape(shirt, () => (g.moveTo(x - 74, y + 190), g.quadraticCurveTo(x - 70, y + 78, x, y + 74), g.quadraticCurveTo(x + 70, y + 78, x + 74, y + 190)));
  oval(skin, x, y, 62, 68);
  shape(hair, () => (g.moveTo(x - 66, y - 6), g.bezierCurveTo(x - 76, y - 96, x + 76, y - 96, x + 66, y - 6), g.quadraticCurveTo(x + 30, y - 48, x - 10, y - 34), g.quadraticCurveTo(x - 46, y - 34, x - 66, y - 6)));
  eye(x - 22, y + 2, 9);
  eye(x + 22, y + 2, 9);
  if (hands) curve(x - 24, y + 28, x, y + 52, x + 24, y + 28, 7);
}
export function birthday(g, found) {
  g.save();
  g.scale(EDGE / 512, EDGE / 512);
  const { oval, poly, shape, path } = brush(g);
  g.fillStyle = '#ffe1ad';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9; i++) (g.fillStyle = '#ffd796'), g.fillRect(i * 64, 0, 30, 370);
  g.fillStyle = '#b9784a';
  g.fillRect(0, 372, 512, 140);
  // flags
  path([[0, 24], [120, 52], [250, 40], [330, 14]], 5);
  [[40, 32, '#e5644e'], [104, 48, '#4fb3a5'], [168, 48, '#ffc04d'], [232, 42, '#8f8bd8'], [292, 26, '#e5644e']].forEach(([x, y, c]) => poly(c, [[x - 18, y], [x + 18, y], [x, y + 36]]));
  // clock with two sixes
  oval('#fff', 404, 88, 56, 56);
  [['۶', 0, -36], ['۳', 37, 2], ['۶', 0, 38], ['۹', -37, 2]].forEach(([t, x, y]) => write(g, t, 404 + x, 88 + y, 32));
  path([[404, 88], [404, 64]], 7);
  path([[404, 88], [422, 96]], 7);
  // the child waves with six fingers
  kid(g, 214 - 24, 262);
  shape('#f1c39c', () => (g.moveTo(134, 372), g.quadraticCurveTo(96, 330, 100, 262), g.lineTo(126, 258), g.quadraticCurveTo(128, 310, 156, 346), g.closePath()));
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.34;
    const [x, y] = [111 + Math.cos(a) * 52, 246 + Math.sin(a) * 52];
    g.lineWidth = 21;
    g.strokeStyle = '#2a2320';
    g.beginPath(), g.moveTo(111, 246), g.lineTo(x, y), g.stroke();
    g.lineWidth = 11;
    g.strokeStyle = '#f1c39c';
    g.beginPath(), g.moveTo(111, 246), g.lineTo(x, y), g.stroke();
  }
  oval('#f1c39c', 111, 248, 22, 22, 0, false);
  cat(g, 392, 312, 0.82, true);
  // table, cake, one candle in the air
  shape('#d9584a', () => g.roundRect(20, 424, 472, 100, 12));
  shape('#fff6e6', () => g.roundRect(168, 352, 168, 78, 14));
  shape('#f08aa8', () => (g.moveTo(168, 384), g.lineTo(168, 366), g.quadraticCurveTo(168, 350, 184, 350), g.lineTo(320, 350), g.quadraticCurveTo(336, 350, 336, 366), g.lineTo(336, 384), g.quadraticCurveTo(315, 402, 294, 384), g.quadraticCurveTo(273, 402, 252, 384), g.quadraticCurveTo(231, 402, 210, 384), g.quadraticCurveTo(189, 402, 168, 384)));
  const candle = (x, y) => (shape('#4fb3a5', () => g.roundRect(x - 7, y, 14, 38, 4)), oval('#ffb52e', x, y - 13, 8, 13));
  candle(292, 312);
  candle(258, 312);
  candle(SPOT_AT[3][0] + 62, SPOT_AT[3][1] - 4);
  for (const i of found) {
    const [x, y, r] = spotAt(i);
    g.strokeStyle = '#fff';
    g.lineWidth = 16;
    g.beginPath(), g.arc(x, y, r, 0, 7), g.stroke();
    g.strokeStyle = '#e0301e';
    g.lineWidth = 9;
    g.beginPath(), g.arc(x, y, r, 0, 7), g.stroke();
  }
  g.restore();
}
/** Where a mistake is, in 512 x 512. */
export const spotAt = (i) => (i === 3 ? [284, 214, 42] : i === 2 ? [392, 242, 46] : SPOT_AT[i]);

// ---- five situations ----
const SCENES = [
  (g) => { // a television with a player
    const { oval, poly, shape, path } = brush(g);
    shape('#3a2c4a', () => g.roundRect(46, 60, 420, 310, 26));
    shape('#7ec8f0', () => g.roundRect(72, 86, 368, 258, 12));
    g.fillStyle = '#5fae5a';
    g.fillRect(77, 280, 358, 60);
    g.save();
    g.beginPath(), g.roundRect(76, 90, 360, 250, 10), g.clip();
    kid(g, 220, 200, { shirt: '#e5644e', hair: '#231815' });
    write(g, '۷', 220, 316, 58, '#fff');
    g.restore();
    oval('#fff', 372, 268, 40, 40);
    poly('#2a2320', [[372, 250], [389, 263], [382, 283], [362, 283], [355, 263]], false);
    shape('#ffc04d', () => g.roundRect(60, 392, 392, 76, 18));
    write(g, 'پلی‌استیشن مجانی!', 256, 432, 50, '#5a1408', 360);
    path([[200, 60], [160, 16]], 7);
    path([[310, 60], [350, 16]], 7);
  },
  (g) => { // a phone that rings
    const { oval, shape, curve } = brush(g);
    shape('#2c2338', () => g.roundRect(146, 28, 220, 452, 36));
    shape('#5b3f86', () => g.roundRect(162, 56, 188, 396, 18));
    oval('#f7ead0', 256, 158, 58, 58);
    write(g, '؟', 256, 166, 96, '#5b3f86');
    write(g, 'شماره‌ی ناشناس', 256, 254, 34, '#fff', 170);
    write(g, 'زود! پول بفرست!', 256, 300, 30, '#ffc04d', 170);
    oval('#59b56d', 210, 392, 30, 30);
    oval('#e5644e', 302, 392, 30, 30);
    for (const m of [-1, 1]) for (const r of [0, 1]) curve(256 + m * (136 + r * 34), 130 - r * 24, 256 + m * (164 + r * 44), 180, 256 + m * (136 + r * 34), 230 + r * 24, 10);
  },
  (g) => { // a friend's photo
    const { oval, shape, poly } = brush(g);
    g.save();
    g.translate(256, 250);
    g.rotate(-0.06);
    shape('#fff', () => g.roundRect(-170, -200, 340, 400, 10));
    g.fillStyle = '#bfe3dc';
    g.fillRect(-146, -176, 292, 292);
    g.beginPath(), g.rect(-146, -176, 292, 292), g.save(), g.clip();
    kid(g, 0, -44, { shirt: '#8f8bd8', hair: '#8a4a22' });
    poly('#6b4a8a', [[-62, -96], [62, -96], [0, -176]]);
    oval('#e0301e', 0, -28, 20, 18);
    g.restore();
    write(g, 'دوستم', 0, 160, 54);
    g.restore();
  },
  (g) => { // a chat window that asks too much
    const { oval, shape, eye, path } = brush(g);
    shape('#f0a63a', () => g.roundRect(60, 262, 170, 140, 34));
    shape('#04211f', () => g.roundRect(80, 284, 130, 82, 16));
    eye(116, 322, 12);
    eye(174, 322, 12);
    for (const x of [116, 174]) oval('#7ff3e4', x, 322, 13, 17, 0, false);
    path([[145, 262], [145, 232]], 7);
    oval('#e0301e', 145, 222, 13, 13);
    shape('#5f8ad0', () => (g.moveTo(230, 286), g.lineTo(262, 236), g.lineTo(290, 236), g.closePath()));
    shape('#5f8ad0', () => g.roundRect(150, 46, 320, 196, 30));
    write(g, 'مدرسه‌ت کجاست؟', 310, 108, 46, '#fff', 290);
    write(g, 'رمزت چیه؟', 310, 180, 46, '#fff', 290);
    shape('#e8dcc4', () => g.roundRect(60, 424, 392, 52, 20));
  },
  (g) => { // homework
    const { shape, path, poly } = brush(g);
    g.save();
    g.translate(236, 262);
    g.rotate(0.05);
    shape('#fff', () => g.roundRect(-160, -210, 330, 420, 12));
    write(g, 'انشا: تابستانِ من', 5, -160, 44, DARK, 290);
    for (let y = -100; y < 190; y += 52) path([[-128, y], [138, y]], 4);
    g.restore();
    poly('#ffc04d', [[330, 330], [440, 140], [478, 162], [368, 352]]);
    poly('#f1c39c', [[330, 330], [368, 352], [322, 384]]);
    poly('#e5644e', [[440, 140], [478, 162], [492, 136], [455, 115]]);
  },
];
export function scene(g, i) {
  paper(g);
  g.save();
  g.scale(EDGE / 512, EDGE / 512);
  SCENES[i](g);
  g.restore();
}

/** The wall of the attic at night: planks, a window to the snow, shelves with paint. */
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
    g.fillStyle = `rgb(${74 * v}, ${46 * v}, ${92 * v})`;
    g.fillRect(i * 79, 0, 77, 1536);
    g.strokeStyle = 'rgba(20, 8, 34, .35)';
    g.lineWidth = 2;
    for (let k = 0; k < 4; k++) g.beginPath(), g.moveTo(i * 79 + 12 + k * 17, 0), g.bezierCurveTo(i * 79 + 30 * rnd(i, k), 500, i * 79 + 70 * rnd(k, i), 900, i * 79 + 14 + k * 16, 1536), g.stroke();
    g.fillStyle = '#1b0d2a';
    g.fillRect(i * 79 + 77, 0, 3, 1536);
  }
  // window
  const [x, y, w, h] = [X(-5.3), Y(5.15), 2.75 * u, 4.1 * u];
  const arch = (d) => (g.beginPath(), g.moveTo(x - d, y + h + d), g.lineTo(x - d, y + w / 2), g.arc(x + w / 2, y + w / 2, w / 2 + d, Math.PI, 0), g.lineTo(x + w + d, y + h + d), g.closePath());
  g.fillStyle = '#c98a4f';
  arch(18), g.fill();
  g.save();
  arch(0), g.clip();
  const sky = g.createLinearGradient(0, y, 0, y + h);
  [[0, '#10204f'], [0.6, '#31589a'], [1, '#8fb3e0']].forEach(([at, color]) => sky.addColorStop(at, color));
  g.fillStyle = sky;
  g.fillRect(x, y, w, h);
  g.fillStyle = '#fff3cf';
  g.beginPath(), g.arc(x + w * 0.68, y + h * 0.2, 24, 0, 7), g.fill();
  for (const [base, color, k] of [[0.68, '#6f92c8', 1], [0.8, '#c4d8f2', 2]]) {
    g.fillStyle = color;
    g.beginPath(), g.moveTo(x, y + h);
    for (let i = 0; i <= w; i += 6) g.lineTo(x + i, y + h * base - Math.sin(i * 0.017 * k + k * 2) * 22);
    g.lineTo(x + w, y + h), g.fill();
  }
  for (const [a, b, s] of [[0.18, 0.86, 1], [0.6, 0.9, 1.25]]) {
    const [p, q] = [x + w * a, y + h * b];
    g.fillStyle = '#5a3a4a';
    g.fillRect(p, q - 26 * s, 44 * s, 30 * s);
    g.fillStyle = '#fff';
    g.beginPath(), g.moveTo(p - 7 * s, q - 24 * s), g.lineTo(p + 22 * s, q - 50 * s), g.lineTo(p + 51 * s, q - 24 * s), g.fill();
    g.fillStyle = '#ffcf6a';
    g.fillRect(p + 15 * s, q - 19 * s, 13 * s, 13 * s);
  }
  g.restore();
  // shelf with jars, right of the easel
  g.fillStyle = '#a86b3a';
  g.fillRect(X(4.9), Y(3.2), 6 * u, 16);
  ['#e5644e', '#ffc04d', '#4fb3a5', '#8f8bd8', '#f08aa8', '#7ec8f0'].forEach((color, i) => {
    g.fillStyle = '#efe6d6';
    g.fillRect(X(5.1 + i * 0.75), Y(3.95), 44, 0.75 * u);
    g.fillStyle = color;
    g.fillRect(X(5.1 + i * 0.75), Y(3.65), 44, 0.45 * u);
  });
  return Object.assign(texture(c), { window: { x: -5.3, y: 1.05, w: 2.75, h: 4.1 } });
}
