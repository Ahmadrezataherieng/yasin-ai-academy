// Pictures drawn in code: the five riddles against the rules, the robot's
// face, small paper cards with the real drawings.
import * as THREE from 'three';
import { SIDE, drawing } from './mind.js';

const INK = '#2a2320';
const PAPER = '#fbf6ea';

const canvas = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export function texture(c) {
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

/** 28 x 28 dots as a soft pen drawing. */
const tiny = canvas(SIDE);
const soft = canvas(1);
export function pen(g, rows, x, y, size) {
  const small = tiny.getContext('2d', { willReadFrequently: true });
  const dots = small.createImageData(SIDE, SIDE);
  for (let i = 0; i < SIDE * SIDE; i++) dots.data[i * 4 + 3] = (rows[Math.floor(i / SIDE)] >> (SIDE - 1 - (i % SIDE))) & 1 ? 255 : 0;
  small.putImageData(dots, 0, 0);
  if (soft.width !== size) soft.width = soft.height = size;
  const s = soft.getContext('2d', { willReadFrequently: true });
  s.clearRect(0, 0, size, size);
  s.imageSmoothingEnabled = true;
  s.imageSmoothingQuality = 'high';
  s.drawImage(tiny, 0, 0, size, size);
  const img = s.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.max(0, Math.min(1, (img.data[i + 3] / 255 - 0.32) * 3.4));
    img.data[i] = 42; img.data[i + 1] = 35; img.data[i + 2] = 60;
    img.data[i + 3] = v * 255;
  }
  s.putImageData(img, 0, 0);
  g.drawImage(soft, x, y);
}

/** All small cards in one picture, `n` x `n` cells. */
export function sheet(ids, n, cell = 100) {
  const c = canvas(n * cell);
  const g = c.getContext('2d');
  g.fillStyle = PAPER;
  g.fillRect(0, 0, c.width, c.height);
  ids.forEach((id, i) => pen(g, drawing(id), (i % n) * cell + cell * 0.09, Math.floor(i / n) * cell + cell * 0.09, Math.round(cell * 0.82)));
  return texture(c);
}

// ---- the five big pictures ----
export function brush(g) {
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 9;
  const shape = (fill, draw, line = true) => {
    g.beginPath();
    draw(g);
    if (fill) (g.fillStyle = fill), g.fill();
    if (line) g.stroke();
  };
  const oval = (fill, x, y, rx, ry, a = 0, line = true) => shape(fill, () => g.ellipse(x, y, rx, ry, a, 0, 7), line);
  const poly = (fill, points, line = true) => shape(fill, () => (points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))), g.closePath()), line);
  const path = (points, width = 9) => {
    g.lineWidth = width;
    shape(null, () => points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))));
    g.lineWidth = 9;
  };
  const curve = (x0, y0, cx, cy, x1, y1, width = 9) => {
    g.lineWidth = width;
    shape(null, () => (g.moveTo(x0, y0), g.quadraticCurveTo(cx, cy, x1, y1)));
    g.lineWidth = 9;
  };
  const eye = (x, y, r = 13) => {
    oval(INK, x, y, r, r * 1.15, 0, false);
    oval('#fff', x + r * 0.3, y - r * 0.4, r * 0.36, r * 0.36, 0, false);
  };
  return { shape, oval, poly, path, curve, eye };
}

const PICTURES = {
  table(g) {
    const { poly, oval, curve, shape } = brush(g);
    for (const x of [120, 370]) poly('#8a5630', [[x, 250], [x + 30, 250], [x + 24, 440], [x + 6, 440]]);
    for (const x of [70, 420]) poly('#a86a3b', [[x, 262], [x + 34, 262], [x + 27, 470], [x + 7, 470]]);
    poly('#c98a52', [[110, 190], [410, 190], [480, 262], [40, 262]]);
    poly('#a86a3b', [[40, 262], [480, 262], [480, 288], [40, 288]]);
    // a glass of tea
    oval('#f7f1e4', 262, 226, 62, 15);
    shape('#c4541f', () => (g.moveTo(228, 132), g.quadraticCurveTo(246, 180, 234, 222), g.lineTo(290, 222), g.quadraticCurveTo(278, 180, 296, 132), g.closePath()));
    oval('#e07a3a', 262, 132, 34, 9);
    curve(245, 108, 230, 90, 246, 70, 6);
    curve(275, 108, 260, 86, 277, 62, 6);
  },
  grandpa(g) {
    const { oval, curve, shape, eye } = brush(g);
    shape('#3c6e8f', () => (g.moveTo(70, 500), g.quadraticCurveTo(90, 385, 256, 385), g.quadraticCurveTo(422, 385, 442, 500)));
    oval('#e8b48c', 122, 250, 30, 42);
    oval('#e8b48c', 390, 250, 30, 42);
    oval('#f1c39c', 256, 240, 130, 158);
    shape('#eeeae2', () => (g.moveTo(126, 200), g.quadraticCurveTo(100, 250, 134, 290), g.quadraticCurveTo(150, 240, 150, 180), g.closePath()));
    shape('#eeeae2', () => (g.moveTo(386, 200), g.quadraticCurveTo(412, 250, 378, 290), g.quadraticCurveTo(362, 240, 362, 180), g.closePath()));
    curve(186, 138, 256, 120, 326, 138, 5);
    curve(196, 162, 256, 148, 316, 162, 5);
    eye(206, 232);
    eye(306, 232);
    g.lineWidth = 7;
    oval(null, 206, 232, 42, 38);
    oval(null, 306, 232, 42, 38);
    curve(248, 226, 256, 218, 264, 226, 7);
    oval('#e8a77d', 256, 276, 26, 22);
    shape('#f4f1ea', () => (g.moveTo(256, 296), g.bezierCurveTo(210, 276, 160, 300, 116, 270), g.bezierCurveTo(130, 350, 220, 360, 256, 322), g.bezierCurveTo(292, 360, 382, 350, 396, 270), g.bezierCurveTo(352, 300, 302, 276, 256, 296)));
    curve(226, 356, 256, 376, 286, 356, 7);
  },
  bat(g) {
    const { oval, poly, shape, eye } = brush(g);
    oval('#f6d977', 400, 90, 52, 52, 0, false);
    for (const m of [1, -1]) {
      const X = (x) => 256 + m * x;
      shape('#5a4b7c', () => (g.moveTo(X(40), 230), g.quadraticCurveTo(X(120), 130, X(236), 150), g.quadraticCurveTo(X(212), 220, X(226), 300), g.quadraticCurveTo(X(170), 262, X(140), 322), g.quadraticCurveTo(X(100), 280, X(46), 340), g.closePath()));
      poly('#7a68a3', [[X(28), 170], [X(82), 70], [X(92), 196]]);
    }
    oval('#7a68a3', 256, 262, 92, 112);
    oval('#a898cc', 256, 306, 54, 58, 0, false);
    eye(224, 232, 17);
    eye(288, 232, 17);
    oval(INK, 256, 262, 9, 7, 0, false);
    shape('#a33a3a', () => (g.moveTo(220, 278), g.quadraticCurveTo(256, 322, 292, 278), g.closePath()));
    poly('#fff', [[236, 284], [250, 286], [243, 304]], false);
    poly('#fff', [[262, 286], [276, 284], [269, 304]], false);
  },
  fox(g) {
    const { oval, poly, shape, eye, path } = brush(g);
    shape('#e2752b', () => (g.moveTo(350, 400), g.bezierCurveTo(500, 420, 500, 250, 432, 210), g.bezierCurveTo(440, 290, 390, 330, 340, 340), g.closePath()));
    shape('#fff6e6', () => (g.moveTo(432, 210), g.bezierCurveTo(480, 240, 488, 290, 470, 316), g.quadraticCurveTo(440, 290, 436, 262), g.closePath()));
    oval('#e2752b', 256, 380, 104, 86);
    for (const x of [180, 226, 286, 332]) shape('#3b2a22', () => g.roundRect(x - 17, 410, 34, 74, 14));
    oval('#fff6e6', 256, 386, 50, 56, 0, false);
    for (const m of [1, -1]) {
      const X = (x) => 256 + m * x;
      poly('#e2752b', [[X(40), 120], [X(118), 22], [X(136), 176]]);
      poly('#3b2a22', [[X(76), 108], [X(108), 58], [X(118), 140]], false);
    }
    shape('#e2752b', () => (g.moveTo(256, 320), g.quadraticCurveTo(120, 262, 122, 160), g.quadraticCurveTo(256, 60, 390, 160), g.quadraticCurveTo(392, 262, 256, 320)));
    shape('#fff6e6', () => (g.moveTo(256, 318), g.quadraticCurveTo(150, 270, 130, 206), g.quadraticCurveTo(220, 200, 256, 268), g.quadraticCurveTo(292, 200, 382, 206), g.quadraticCurveTo(362, 270, 256, 318)), false);
    shape(null, () => (g.moveTo(256, 320), g.quadraticCurveTo(120, 262, 122, 160), g.quadraticCurveTo(256, 60, 390, 160), g.quadraticCurveTo(392, 262, 256, 320)));
    eye(206, 194, 15);
    eye(306, 194, 15);
    oval(INK, 256, 306, 20, 15, 0, false);
    for (const m of [1, -1]) for (const y of [-14, 0, 14]) path([[256 + m * 44, 282 + y * 0.4], [256 + m * 158, 276 + y * 1.7]], 5);
  },
  loaf(g) {
    const { oval, poly, shape, curve, path } = brush(g);
    oval('#c94f4f', 256, 420, 212, 56);
    oval('#e07a6c', 256, 404, 186, 40, 0, false);
    // a cat asleep on its paws: no legs to be seen
    shape('#e9a14a', () => (g.moveTo(80, 400), g.bezierCurveTo(60, 220, 250, 180, 370, 230), g.bezierCurveTo(460, 270, 460, 370, 430, 404), g.closePath()));
    for (const x of [300, 340, 380]) curve(x, 226 + (x - 300) * 0.3, x - 8, 262, x + 6, 290, 13);
    shape('#e9a14a', () => (g.moveTo(420, 400), g.bezierCurveTo(330, 440, 240, 430, 214, 396), g.bezierCurveTo(280, 404, 350, 380, 396, 350)));
    // ears folded flat
    poly('#e9a14a', [[92, 262], [60, 238], [140, 232]]);
    poly('#e9a14a', [[204, 236], [276, 226], [252, 272]]);
    oval('#f0b263', 168, 312, 102, 84);
    curve(110, 306, 128, 324, 146, 306, 8);
    curve(190, 306, 208, 324, 226, 306, 8);
    poly('#d9707a', [[158, 330], [178, 330], [168, 342]]);
    curve(168, 344, 156, 358, 144, 348, 6);
    curve(168, 344, 180, 358, 192, 348, 6);
    g.fillStyle = INK;
    for (const [x, y, s] of [[300, 170, 44], [350, 122, 58], [414, 66, 74]]) {
      path([[x, y], [x + s * 0.6, y], [x, y + s * 0.6], [x + s * 0.6, y + s * 0.6]], s / 8);
    }
  },
};

/** One big card: picture, and the robot's red stamp. */
export function poster(name, stamp) {
  const c = canvas(640, 760);
  const g = c.getContext('2d');
  g.fillStyle = PAPER;
  g.fillRect(0, 0, 640, 760);
  g.save();
  g.translate(38, 20);
  g.scale(1.1, 1.1);
  PICTURES[name](g);
  g.restore();
  g.save();
  g.translate(320, 664);
  g.rotate(-0.05);
  g.strokeStyle = g.fillStyle = '#c4321f';
  g.lineWidth = 10;
  g.beginPath();
  g.roundRect(-250, -62, 500, 124, 20);
  g.stroke();
  g.font = '400 92px Lalezar, Vazirmatn, Tahoma';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.direction = 'rtl';
  g.fillText(stamp, 0, 8, 460);
  g.restore();
  return texture(c);
}

export function back() {
  const c = canvas(640, 760);
  const g = c.getContext('2d');
  g.fillStyle = '#17605a';
  g.fillRect(0, 0, 640, 760);
  g.strokeStyle = '#ffc04d';
  g.lineWidth = 12;
  g.strokeRect(34, 34, 572, 692);
  g.fillStyle = '#ffc04d';
  g.font = '400 470px Lalezar, Vazirmatn, Tahoma';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('؟', 320, 410);
  return texture(c);
}

/** Words on a strip of paper, a sign or a flag. */
export function strip(text, { ink = INK, paper = PAPER, w = 512, h = 128, size = 88 } = {}) {
  const c = canvas(w, h);
  const g = c.getContext('2d');
  if (paper) {
    g.fillStyle = paper;
    g.beginPath();
    g.roundRect(4, 4, w - 8, h - 8, 22);
    g.fill();
  }
  g.fillStyle = ink;
  g.font = `400 ${size}px Lalezar, Vazirmatn, Tahoma`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.direction = 'rtl';
  g.fillText(text, w / 2, h * 0.55, w - 36);
  return texture(c);
}

export function cork() {
  const c = canvas(512);
  const g = c.getContext('2d');
  g.fillStyle = '#b07f4e';
  g.fillRect(0, 0, 512, 512);
  let x = 9;
  const rnd = () => ((x = (x * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = ['#8f6237', '#c99a66', '#a4713f', '#dcb27e', '#7a5029'][Math.floor(rnd() * 5)];
    g.globalAlpha = 0.25 + rnd() * 0.45;
    g.beginPath();
    g.ellipse(rnd() * 512, rnd() * 512, 1 + rnd() * 5, 1 + rnd() * 3, rnd() * 3, 0, 7);
    g.fill();
  }
  const map = texture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}

/** The robot's face on its little screen. */
export function face(g, mood, blink) {
  const { width: w, height: h } = g.canvas;
  g.fillStyle = '#04211f';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = g.fillStyle = '#7ff3e4';
  g.shadowColor = '#7ff3e4';
  g.shadowBlur = 16;
  g.lineWidth = 13;
  g.lineCap = 'round';
  for (const m of [-1, 1]) {
    const x = w / 2 + m * w * 0.21;
    const y = h * 0.42;
    g.beginPath();
    if (blink) (g.moveTo(x - 22, y), g.lineTo(x + 22, y), g.stroke());
    else if (mood === 'happy') (g.arc(x, y + 12, 24, Math.PI * 1.08, Math.PI * 1.92), g.stroke());
    else if (mood === 'wow') (g.arc(x, y, 27, 0, 7), g.stroke());
    else if (mood === 'sad') (g.ellipse(x, y + 4, 15, 20, 0, 0, 7), g.fill(), g.beginPath(), g.moveTo(x - m * 24, y - 40), g.lineTo(x + m * 24, y - 24), g.stroke());
    else if (mood === 'think') (g.ellipse(x + 8, y - 10, 15, m > 0 ? 24 : 15, 0, 0, 7), g.fill());
    else (g.ellipse(x, y, 17, 26, 0, 0, 7), g.fill());
  }
  g.beginPath();
  const y = h * 0.76;
  if (mood === 'happy') g.arc(w / 2, y - 18, 34, 0.25, Math.PI - 0.25);
  else if (mood === 'wow') g.ellipse(w / 2, y, 13, 17, 0, 0, 7);
  else if (mood === 'sad') g.arc(w / 2, y + 26, 28, Math.PI * 1.2, Math.PI * 1.8);
  else (g.moveTo(w / 2 - (mood === 'think' ? 6 : 22), y), g.lineTo(w / 2 + 24, y - (mood === 'think' ? 8 : 0)));
  g.stroke();
  g.shadowBlur = 0;
}
