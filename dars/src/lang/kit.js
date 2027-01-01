// Small building blocks that the six lessons of this folder share. Pure: no browser, no 3D.
import { esc, fa } from '../util.js';

export { esc, fa };
/** Words of one moment: a big line, a few words, then the buttons. */
export const words = (h, p = '', ...rest) => `<h1>${h}</h1>${p ? `<p>${p}</p>` : ''}${rest.join('')}`;
export const row = (...x) => `<div class="row">${x.join('')}</div>`;
const mark = (a) => `${a.type}-${a.i ?? a.id ?? a.v ?? ''}`;
export const btn = (action, text, kind = '') => `<button class="btn ${kind}" data-p="${mark(action)}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
export const pick = (action, text, on) => `<button class="btn" aria-pressed="${!!on}" data-p="${mark(action)}" data-act='${esc(JSON.stringify(action))}'>${text}</button>`;
export const form = (type, label, button, max = 40) => `<form data-send="${type}" class="name"><input name="q" maxlength="${max}" autocomplete="off" aria-label="${label}" placeholder="${label}"><button class="btn small">${button}</button></form>`;
export const hint = (text) => `<p class="hint">${text}</p>`;
export const miss = (text) => `<p class="miss">${text}</p>`;
export const mission = (text) => `<p class="mission"><b>مأموریت</b>${text}</p>`;

/** One beat for the teacher: title, what to say, the next press, the answer only he sees. */
export const beat = (title, say, next, more = {}) => ({ title, say, ...(next ? { next } : {}), ...more });
export const act = (label, type, rest = {}) => ({ label, action: { type, ...rest } });
export const go = (s, label) => ({ label, action: { type: 'go', s } });

/** What somebody typed: one line, no control signs, Persian letters. */
export const clean = (text, max = 40) => [...String(text ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();
export const whole = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
export const good = (l, rest = {}) => ({ ...l, ...rest, ok: l.ok + 1 });
export const bad = (l, rest = {}) => ({ ...l, ...rest, no: l.no + 1 });
/** By chance, but the same in every window. */
export const roll = (seed) => {
  const next = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return [next, (next >>> 8) / 2 ** 24];
};
export const C = { white: '#ffffff', ink: '#17233f', blue: '#1f62c4', red: '#d8402a', green: '#1d7a4f', yellow: '#ffc22e', grey: '#c6d1e2', pink: '#c2307c', teal: '#0c7d72', purple: '#6b3ac4', sky: '#b5d6ff', mint: '#a6e6bd', rose: '#ffb5a8', cream: '#ffe9a8' };
