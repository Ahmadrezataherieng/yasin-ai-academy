// A pen for bright, big pictures. The picture is always 120 wide and 100 high; stage.js fits it in.
import { fa } from '../util.js';
export const INK = '#17233f', WHITE = '#ffffff', GOLD = '#ffc22e', GREEN = '#1f9d55', RED = '#e8432e', BLUE = '#2f7de1', PINK = '#e85d9b', GREY = '#8a97b1', NIGHT = '#17233f', TEAL = '#12b5a5', PURPLE = '#7c4fd6';
export const COLORS = [BLUE, RED, GREEN, PURPLE];

export class Pen {
  constructor(c, ease) { this.c = c; this.ease = ease; this.hits = []; }
  hit(x, y, w, h, action, drag = false) { this.hits.push({ x, y, w, h, action, drag }); }
  box(x, y, w, h, fill = WHITE, r = 3, line, thick = 0.8) {
    const { c } = this;
    c.beginPath(); c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (line) { c.strokeStyle = line; c.lineWidth = thick; c.stroke(); }
  }
  card(x, y, w, h, line, fill = WHITE) { this.box(x, y + 1.1, w, h, '#17233f1f', 3.5); this.box(x, y, w, h, fill, 3.5, line, 1.2); }
  dot(x, y, r, fill, line, thick = 0.8) {
    const { c } = this;
    c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (line) { c.strokeStyle = line; c.lineWidth = thick; c.stroke(); }
  }
  oval(x, y, rx, ry, fill, turn = 0) { const { c } = this; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, 7); c.fillStyle = fill; c.fill(); }
  line(points, color = INK, thick = 1, dash = []) {
    const { c } = this;
    c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = color; c.lineWidth = thick; c.lineCap = c.lineJoin = 'round'; c.setLineDash(dash); c.stroke(); c.setLineDash([]);
  }
  shape(points, fill) { const { c } = this; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); }
  text(t, x, y, size = 5, color = INK, { align = 'center', weight = 800, face = 'Vazirmatn', dir = 'rtl', max } = {}) {
    const { c } = this;
    c.font = `${weight} ${size}px ${face}, Vazirmatn, Tahoma, sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.direction = dir; c.fillStyle = color;
    c.fillText(typeof t === 'number' ? fa(t) : t, x, y + size * 0.06, max);
  }
  title(t, x, y, size = 8, color = INK) { this.text(t, x, y, size, color, { weight: 400, face: 'Lalezar' }); }
  emoji(t, x, y, size = 12) { const { c } = this; c.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillStyle = INK; c.fillText(t, x, y + size * 0.06); }
  /** A table of dots, 0..255; `see` picks the part that is shown, [x, y, side]. */
  dots(img, n, x, y, size, { see = [0, 0, n], numbers = 0, grid = 0 } = {}) {
    const { c } = this;
    const [sx, sy, side] = see;
    const s = size / side;
    c.save(); c.beginPath(); c.roundRect(x, y, size, size, 2); c.clip();
    for (let j = Math.floor(sy); j < Math.min(n, sy + side); j++) for (let i = Math.floor(sx); i < Math.min(n, sx + side); i++) {
      const v = Math.round(img[j * n + i]);
      const [px, py] = [x + (i - sx) * s, y + (j - sy) * s];
      c.fillStyle = `rgb(${v} ${v} ${v})`; c.fillRect(px, py, s * (1 - grid) + 0.05, s * (1 - grid) + 0.05);
      if (numbers > 0.02) { c.globalAlpha = numbers; this.text(v, px + s / 2, py + s / 2, s * 0.36, v > 125 ? INK : WHITE); c.globalAlpha = 1; }
    }
    c.restore();
  }
  /** The learner of these lessons: a round head with a lamp. mood: 0 calm, 1 happy, -1 lost */
  robot(x, y, s = 1, mood = 0, turn = 0, color = BLUE) {
    const { c } = this;
    c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s);
    this.line([[0, -12], [0, -17]], INK, 1); this.dot(0, -18.5, 2, mood > 0 ? GOLD : mood < 0 ? RED : '#9fd8ff', INK, 0.6);
    this.box(-4.5, 9, 9, 4, '#9db2d6', 1); this.box(-11, 12, 22, 14, color, 5); this.dot(0, 19, 3, mood > 0 ? GOLD : '#dff3ff');
    this.box(-15.5, -4, 4, 9, '#9db2d6', 1.5); this.box(11.5, -4, 4, 9, '#9db2d6', 1.5);
    this.box(-13, -12, 26, 22, color, 7); this.box(-10, -8, 20, 14, NIGHT, 4.5);
    if (mood < 0) for (const e of [-5, 5]) this.line([[e - 1.6, -3.6], [e + 1.6, -0.6]], '#ffe08a', 1), this.line([[e + 1.6, -3.6], [e - 1.6, -0.6]], '#ffe08a', 1);
    else for (const e of [-5, 5]) this.oval(e, -2, 1.7, mood > 0 ? 1.3 : 2.2, '#8ff0ff');
    c.beginPath(); if (mood >= 0) c.arc(0, 1.2, 3, 0.3, 2.84); else c.arc(0, 5, 2.6, 3.5, 5.9); c.strokeStyle = '#8ff0ff'; c.lineWidth = 1; c.stroke();
    c.restore();
  }
  bubble(x, y, w, h, t, { size = 5.5, color = INK, fill = WHITE, tail = 0 } = {}) {
    this.card(x - w / 2, y - h / 2, w, h, null, fill);
    if (tail) this.shape([[x + tail - 2.5, y + h / 2 - 0.3], [x + tail + 2.5, y + h / 2 - 0.3], [x + tail * 1.35, y + h / 2 + 4.5]], fill);
    const list = [t].flat();
    list.forEach((line, i) => this.text(line, x, y + (i - (list.length - 1) / 2) * size * 1.45, size, color, { max: w - 3 }));
  }
  /** apple or pear; `color` is 'red' or 'green' */
  fruit(kind, color, x, y, s = 1) {
    const { c } = this;
    const [main, light] = color === 'red' ? ['#d9342b', '#ff8a7a'] : ['#6fb13a', '#c6e58a'];
    c.save(); c.translate(x, y); c.scale(s, s);
    if (kind === 'apple') { this.dot(-2.4, 0.5, 5, main); this.dot(2.4, 0.5, 5, main); this.oval(0, 2, 5.6, 4.6, main); this.oval(-3.8, -1.3, 1.3, 2, light, 0.5); }
    else { this.dot(0, 3, 5.4, main); this.oval(0, -2.6, 3, 5.2, main); this.oval(-2.6, 2, 1.2, 2.2, light, 0.3); }
    const top = kind === 'apple' ? -3.6 : -7;
    this.line([[0, top], [0.8, top - 3]], '#6b4423', 0.9); this.oval(3, top - 2.2, 2.2, 1, '#3c8b3f', -0.5);
    c.restore();
  }
  bar(x, y, w, h, part, color) { this.box(x, y, w, h, '#17233f1f', h / 2); if (part > 0.005) this.box(x, y, Math.max(h, w * Math.min(1, part)), h, color, h / 2); }
}
