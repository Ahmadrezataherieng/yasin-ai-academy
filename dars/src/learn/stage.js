// The picture of the short lessons: one flat, bright scene, drawn anew for every frame.
// Same face to the outside as the 3D stages. Whatever can be pressed is noted while drawing (pen.hit).
import { Pen } from './pen.js';
import { screenOf } from './index.js';

export const W = 120, H = 100;
export class LearnStage {
  constructor(canvas, { small, calm }) {
    Object.assign(this, { canvas, small, calm, ratio: Math.min(2, devicePixelRatio || 1), key: { castShadow: false }, t: 0, region: { w: 1, h: 1 }, now: new Map() });
    this.ctx = canvas.getContext('2d');
    this.pen = new Pen(this.ctx, (key, goal, speed = 7) => {
      const old = this.now.get(key) ?? goal;
      const next = this.calm || Math.abs(goal - old) < 0.002 ? goal : old + (goal - old) * (1 - Math.exp(-speed * this.dt));
      this.now.set(key, next);
      return next;
    });
  }
  dispose() { this.state = null; }
  resize(region = this.region) {
    this.region = region;
    const { canvas } = this;
    this.size = { w: canvas.clientWidth || region.w, h: canvas.clientHeight || region.h };
    canvas.width = Math.round(this.size.w * this.ratio);
    canvas.height = Math.round(this.size.h * this.ratio);
    this.k = Math.min(region.w / (W + 2), region.h / (H + 4));
    this.x0 = (region.w - W * this.k) / 2;
    this.y0 = (region.h - H * this.k) / 2;
  }
  show(state) {
    const at = `${state.lesson} ${state.s}`;
    if (at !== this.at) this.now.clear(), (this.at = at), (this.t = 0);
    this.state = state;
  }
  frame(dt) {
    if (!this.state || !this.k) return;
    this.dt = Math.min(dt, 0.1);
    this.t += this.dt;
    const { ctx, pen, ratio, k } = this;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const wall = (this.wall ??= getComputedStyle(this.canvas.parentElement).getPropertyValue('--wall').trim() || '#dff3ff');
    ctx.fillStyle = wall; ctx.fillRect(0, 0, this.size.w, this.size.h);
    const light = ctx.createRadialGradient(this.region.w / 2, this.region.h * 0.4, 0, this.region.w / 2, this.region.h * 0.4, Math.max(this.region.w, this.region.h) * 0.6);
    light.addColorStop(0, '#ffffffd9'); light.addColorStop(1, '#ffffff00');
    ctx.fillStyle = light; ctx.fillRect(0, 0, this.size.w, this.size.h);
    ctx.setTransform(ratio * k, 0, 0, ratio * k, this.x0 * ratio, this.y0 * ratio);
    pen.hits = [];
    screenOf(this.state).draw(pen, this.state.learn, this.calm ? 9 : this.t);
  }
  worldAt(x, y) { return [(x - this.x0) / this.k, (y - this.y0) / this.k, 0]; }
  toScreen([x, y]) { return { x: x * this.k + this.x0, y: y * this.k + this.y0 }; }
  /** What a press here does; while the finger moves only things that can be painted count. */
  pick(px, py, moving = false) {
    const [x, y] = this.worldAt(px, py);
    const h = this.pen.hits.findLast((b) => (!moving || b.drag) && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (!h) return null;
    return typeof h.action === 'function' ? h.action((x - h.x) / h.w, (y - h.y) / h.h, moving) : h.action;
  }
}
