// Pictures drawn in code: the powers, the robot's face, lines of light.
import * as THREE from 'three';
import { SIDE } from './mind.js';

const INK = '#2a2320';
const PAPER = '#fbf6ea';

const canvas = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export function texture(c) {
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

/** 28 x 28 dots as a line of light on dark glass. */
const tiny = canvas(SIDE);
const soft = canvas(1);
export function glowPen(g, rows, x, y, size, color = '#fff6e4') {
  const small = tiny.getContext('2d', { willReadFrequently: true });
  const dots = small.createImageData(SIDE, SIDE);
  for (let i = 0; i < SIDE * SIDE; i++) dots.data[i * 4 + 3] = (rows[Math.floor(i / SIDE)] >> (SIDE - 1 - (i % SIDE))) & 1 ? 255 : 0;
  small.putImageData(dots, 0, 0);
  if (soft.width !== size) soft.width = soft.height = size;
  const s = soft.getContext('2d', { willReadFrequently: true });
  s.clearRect(0, 0, size, size);
  s.imageSmoothingEnabled = true;
  s.imageSmoothingQuality = 'high';
  const blur = size / 52;
  if ('filter' in s) s.filter = `blur(${blur}px)`; // rounder corners where the browser can
  s.drawImage(tiny, 0, 0, size, size);
  if ('filter' in s) s.filter = 'none';
  const img = s.getImageData(0, 0, size, size);
  const [r0, g0, b0] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.max(0, Math.min(1, (img.data[i + 3] / 255 - 0.3) * 4));
    const core = Math.max(0, Math.min(1, (img.data[i + 3] / 255 - 0.55) * 2.2)) * 0.75; // white hot in the middle
    img.data[i] = r0 + (255 - r0) * core; img.data[i + 1] = g0 + (255 - g0) * core; img.data[i + 2] = b0 + (255 - b0) * core;
    img.data[i + 3] = v * 255;
  }
  s.putImageData(img, 0, 0);
  g.save();
  g.shadowColor = color;
  g.shadowBlur = size / 14;
  g.drawImage(soft, x, y);
  g.shadowBlur = size / 40;
  g.drawImage(soft, x, y);
  g.restore();
}

// ---- drawing in code ----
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

// ---- the six powers ----
const ICONS = {
  fire(g) {
    const { shape } = brush(g);
    shape('#ff5a1f', () => (g.moveTo(262, 40), g.bezierCurveTo(300, 150, 420, 210, 400, 340), g.bezierCurveTo(390, 440, 320, 480, 256, 480), g.bezierCurveTo(180, 480, 108, 430, 112, 330), g.bezierCurveTo(114, 260, 160, 230, 176, 160), g.bezierCurveTo(210, 190, 222, 220, 222, 250), g.bezierCurveTo(262, 190, 280, 120, 262, 40)), false);
    shape('#ffc53d', () => (g.moveTo(262, 230), g.bezierCurveTo(286, 300, 342, 320, 334, 390), g.bezierCurveTo(326, 446, 290, 466, 256, 466), g.bezierCurveTo(214, 466, 178, 440, 182, 384), g.bezierCurveTo(186, 336, 240, 310, 262, 230)), false);
  },
  bolt(g) {
    brush(g).poly('#ffe04d', [[300, 30], [120, 290], [240, 290], [190, 482], [400, 200], [272, 200], [340, 30]], false);
  },
  ice(g) {
    g.strokeStyle = '#8fe6ff';
    g.lineWidth = 30;
    for (let i = 0; i < 6; i++) {
      g.save();
      g.translate(256, 256);
      g.rotate((i * Math.PI) / 3);
      g.beginPath();
      g.moveTo(0, 0), g.lineTo(0, -212), g.moveTo(-56, -178), g.lineTo(0, -122), g.lineTo(56, -178);
      g.stroke();
      g.restore();
    }
  },
  wind(g) {
    g.strokeStyle = '#a9f5c4';
    g.lineWidth = 38;
    for (const [y, x, r, up] of [[190, 300, 66, 1], [270, 380, 60, 1], [350, 270, 54, -1]]) {
      g.beginPath();
      g.moveTo(50 + Math.abs(270 - y) * 0.4, y);
      g.lineTo(x, y);
      if (up > 0) g.arc(x, y - r, r, Math.PI / 2, -Math.PI * 0.85, true);
      else g.arc(x, y + r, r, -Math.PI / 2, Math.PI * 0.85);
      g.stroke();
    }
  },
  light(g) {
    const { oval } = brush(g);
    g.strokeStyle = '#ffe9a0';
    g.lineWidth = 34;
    for (let i = 0; i < 8; i++) {
      const [c, s] = [Math.cos(i * 0.7854), Math.sin(i * 0.7854)];
      g.beginPath(), g.moveTo(256 + c * 152, 256 + s * 152), g.lineTo(256 + c * 216, 256 + s * 216), g.stroke();
    }
    oval('#fff3c4', 256, 256, 104, 104, 0, false);
  },
  rock(g) {
    const { poly } = brush(g);
    poly('#b98a62', [[90, 400], [60, 270], [150, 130], [300, 86], [430, 190], [456, 340], [380, 430], [200, 450]], false);
    poly('#dcb186', [[150, 130], [300, 86], [330, 200], [200, 262]], false);
    poly('#96693f', [[330, 200], [430, 190], [456, 340], [380, 430], [310, 330]], false);
  },
  none(g) {
    g.strokeStyle = '#cfc9e2';
    g.lineWidth = 46;
    g.beginPath(), g.arc(256, 256, 176, 0, 7), g.moveTo(132, 132), g.lineTo(380, 380), g.stroke();
  },
};
/** A power as a picture with a soft light around it. */
export function icon(id, size = 256) {
  const c = canvas(size);
  const g = c.getContext('2d');
  g.scale(size / 512, size / 512);
  g.translate(51, 51);
  g.scale(0.8, 0.8);
  ICONS[id](g);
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
