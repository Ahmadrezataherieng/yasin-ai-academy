// Yasin's game. It really does only what its rules say: a rule that is missing
// is simply not done. The same file runs on the 3D monitor and behind the link.
import { GOODS, BADS, HEROES, drawSprite, isPicture } from './sprites.js';
import { fa } from '../util.js';

export const RULES = ['move', 'fall', 'score', 'hurt', 'over', 'fast'];
export const ALL = (1 << RULES.length) - 1;
export const has = (r, name) => !!(r & (1 << RULES.indexOf(name)));
export const SPEEDS = ['آروم', 'معمولی', 'تند'];
export const LINE = 0.87; // where the hero stands

/** A game: h hero, g good thing, b bad thing, r rules, sp speed. */
export const newGame = () => ({ h: HEROES[0][1], g: 0, b: 0, r: 0, sp: 1 });

export class Game {
  constructor(game) {
    this.cfg = game;
    this.x = 0.5;
    this.want = null;
    this.things = [];
    this.score = 0;
    this.lives = 3;
    this.t = 0;
    this.wait = 0.5;
    this.no = 0;
    this.over = false;
  }
  rule(name) {
    return has(this.cfg.r, name);
  }
  step(dt, random = Math.random) {
    if (this.over) return;
    this.t += dt;
    if (this.rule('move') && this.want !== null) {
      const way = Math.min(0.94, Math.max(0.06, this.want)) - this.x;
      this.x += Math.sign(way) * Math.min(Math.abs(way), 1.9 * dt);
    }
    const pace = [0.75, 1, 1.35][this.cfg.sp] * (this.rule('fast') ? 1 + Math.min(1.4, this.score * 0.05) : 1);
    if (this.rule('fall')) {
      this.wait -= dt * pace;
      if (this.wait <= 0) {
        this.wait = 0.95;
        const bad = this.no > 0 && random() < 0.32;
        this.things.push({ n: this.no++ % 1000, bad, x: 0.08 + random() * 0.84, y: -0.08 });
      }
    }
    for (const thing of this.things) {
      thing.y += 0.36 * pace * dt;
      if (Math.abs(thing.y - LINE) > 0.07 || Math.abs(thing.x - this.x) > 0.115) continue;
      if (thing.bad ? !this.rule('hurt') : !this.rule('score')) continue; // nobody told it what to do
      thing.gone = true;
      if (thing.bad) this.lives -= 1;
      else this.score += 1;
    }
    this.things = this.things.filter((thing) => !thing.gone && thing.y < 1.1);
    if (this.rule('over') && this.lives <= 0) this.over = true;
    if (this.t > 180) this.over = true;
  }
  /** Everything the other devices need to draw the same, as few numbers. */
  snap() {
    const n = (v) => Math.round(v * 1000);
    return [n(this.x), this.score, this.lives, ...this.things.slice(0, 9).flatMap((a) => [a.n * 2 + (a.bad ? 1 : 0), n(a.x), n(a.y)])];
  }
}

/** The opposite of snap(). */
export function readSnap(s) {
  if (!Array.isArray(s) || s.length < 3 || s.length > 30 || !s.every(Number.isFinite)) return null;
  const things = [];
  for (let i = 3; i + 2 < s.length; i += 3) things.push({ n: s[i] >> 1, bad: !!(s[i] & 1), x: s[i + 1] / 1000, y: s[i + 2] / 1000 });
  return { x: s[0] / 1000, score: s[1], lives: s[2], things };
}

/** Draws the field into the square x, y, s. `view` = Game or snapshot; without one the hero just waits. */
export function drawGame(g, cfg, view, x, y, s, note = '') {
  g.save();
  g.beginPath();
  g.rect(x, y, s, s);
  g.clip();
  const sky = g.createLinearGradient(0, y, 0, y + s);
  sky.addColorStop(0, '#7cc7e8');
  sky.addColorStop(1, '#e6f4dc');
  g.fillStyle = sky;
  g.fillRect(x, y, s, s);
  g.fillStyle = '#ffffffb0';
  for (const [a, b, r] of [[0.2, 0.2, 0.07], [0.28, 0.18, 0.09], [0.37, 0.21, 0.06], [0.72, 0.36, 0.06], [0.8, 0.34, 0.08]]) {
    g.beginPath();
    g.arc(x + a * s, y + b * s, r * s, 0, 7);
    g.fill();
  }
  g.fillStyle = '#5fae57';
  g.fillRect(x, y + s * 0.94, s, s * 0.06);
  const hero = s * 0.17;
  for (const a of view?.things ?? []) drawSprite(g, (a.bad ? BADS[cfg.b] : GOODS[cfg.g])[1], x + a.x * s - s * 0.06, y + a.y * s - s * 0.06, s * 0.12);
  drawSprite(g, cfg.h, x + (view?.x ?? 0.5) * s - hero / 2, y + LINE * s - hero * 0.55, hero);
  g.textBaseline = 'middle';
  g.direction = 'rtl';
  if (view) {
    g.fillStyle = '#12322fd0';
    g.fillRect(x, y, s, s * 0.1);
    g.fillStyle = '#fff6e4';
    g.font = `800 ${s * 0.055}px Vazirmatn, sans-serif`;
    g.textAlign = 'right';
    g.fillText(`امتیاز: ${fa(view.score)}`, x + s * 0.97, y + s * 0.053);
    g.textAlign = 'left';
    g.fillText(`جون: ${view.lives < 0 ? 'منفی ' : ''}${fa(Math.abs(view.lives))}`, x + s * 0.03, y + s * 0.053);
  }
  if (note) {
    g.textAlign = 'center';
    g.font = `800 ${s * 0.06}px Vazirmatn, sans-serif`;
    const w = g.measureText(note).width + s * 0.1;
    g.fillStyle = '#12322fe8';
    g.fillRect(x + s / 2 - w / 2, y + s * 0.42, w, s * 0.13);
    g.fillStyle = '#ffc04d';
    g.fillText(note, x + s / 2, y + s * 0.49);
  }
  g.restore();
}

// ---- the link: 1.<hero>.<good><bad><speed><rules>.<name> ----

export const giftCode = (game, name) => `1.${game.h}.${game.g}${game.b}${game.sp}${String(game.r).padStart(2, '0')}.${encodeURIComponent(name)}`;
export function readGift(code) {
  const [v, h, n, ...rest] = String(code ?? '').split('.');
  if (v !== '1' || !isPicture(h) || !/^[0-2][01][0-2]\d\d$/.test(n ?? '')) return null;
  let name = rest.join('.');
  try {
    name = decodeURIComponent(name);
  } catch {}
  const r = +n.slice(3);
  return r > ALL ? null : { game: { h, g: +n[0], b: +n[1], sp: +n[2], r }, name: [...name].slice(0, 24).join('') || 'بازیِ یاسین' };
}
const HOME = 'https://dars.ahmadreza.de/';
export const giftLink = (c) => `${/^https?:$/.test(location.protocol) ? location.origin + '/' : HOME}#bazi=${giftCode(c.game, c.name)}`;
