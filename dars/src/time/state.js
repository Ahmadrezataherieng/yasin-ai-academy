// The time machine: its own part of the lesson state (state.t) and its actions
// (all of them start with "t."). Pure, like ../state.js.
import { PLACES } from './mind.js';

export { PLACES };
export const TIME_SCREENS = ['mach', 'fly', 'film', 'make', 'mind'];
export const MACHINE_PARTS = ['dial', 'core', 'brain', 'back'];
export const COLUMN = ['base', 'drum', 'drum', 'bull'];
export const ROAD = 8;
export const MAX_HANDS = 8;
export const EXAMPLES = [
  ['یه کاخ با ستون‌های بلند', 0], ['فیل پشمالو توی برف', 3], ['یه کوه سه‌گوش وسط شن', 1], ['بزی که می‌پره برگ بخوره', 2],
  ['سنگ گنده رو با طناب بکشیم', 1], ['دور آتیش توی غار', 3], ['کاسه‌ای که روش نقاشی داره', 2], ['گاوهای سنگی بالای ستون', 0],
];
export const SLOTS = { where: 4, who: 3, does: 3, cam: 3, style: 3 };
export const WAYS = ['tools', 'steps', 'own', 'safe'];

export const initialTime = () => ({
  parts: [], hue: 0, name: '',
  at: null, // where the machine stands: a place, or null = workshop
  n: 0, // number of flights, so that every device knows a new one started
  m: null, // the job in this place
  stamps: [],
  lab: [], // the child's label for each example
  extra: [], // own examples [text, place]
  trained: false, ask: '',
  pr: {}, film: null, // choices of the director, number of the showing
  way: null,
});

const text = (v, n) => [...String(v ?? '').replace(/[\u0000-\u001f<>]/g, '')].slice(0, n).join('');
const START = {
  pers: () => ({ k: 0, no: 0 }),
  pyr: () => ({ wet: false, x: 0, n: 0, dryN: 0, wetN: 0 }),
  goat: () => ({ v: 0 }),
  cave: () => ({ c: 0, h: [] }),
};
export const isDone = (at, m) => !!m && (at === 'pers' ? m.k >= COLUMN.length : at === 'pyr' ? !!(m.dryN && m.wetN) : at === 'goat' ? m.v === 2 : m.h.length > 0);

function work(at, m, a) {
  if (at === 'pers') {
    if (m.k >= COLUMN.length || !COLUMN.includes(a.v)) return m;
    return a.v === COLUMN[m.k] ? { k: m.k + 1, no: 0 } : { ...m, no: m.no + 1 };
  }
  if (at === 'pyr') {
    if (a.v === 'wet' || a.v === 'dry') return { ...m, wet: a.v === 'wet', x: 0, n: 0 };
    if (a.v !== 'pull' || m.x >= ROAD) return m;
    const x = m.x + (m.wet ? 2 : 1);
    const n = m.n + 1;
    return { ...m, x, n, ...(x >= ROAD ? { [m.wet ? 'wetN' : 'dryN']: n } : {}) };
  }
  if (at === 'goat') return [0, 1, 2].includes(a.v) && a.v !== m.v ? { v: a.v } : m;
  if (a.v === 'c0' || a.v === 'c1') return { ...m, c: +a.v[1] };
  if (a.v === 'wipe') return { ...m, h: [] };
  if (a.v === 'hand' && a.x >= 0 && a.x <= 1 && a.y >= 0 && a.y <= 1 && m.h.length < MAX_HANDS) {
    const r = (n) => Math.round(n * 1000) / 1000;
    return { ...m, h: [...m.h, [r(a.x), r(a.y), m.c]] };
  }
  return m;
}

const fly = (t, to) => ({ ...t, at: to, n: t.n + 1, m: START[to]() });
const whole = (t) => (t.parts.length === MACHINE_PARTS.length ? t : { ...t, parts: [...MACHINE_PARTS] });

/** Turning to a screen: the machine is whole from the second screen on, and at home everywhere but in 'fly'. */
export function enter(t, screen) {
  const next = screen === 'mach' ? t : whole(t);
  return next.at || next.film ? { ...next, at: null, m: null, film: null } : next;
}

/** Returns a new t, the same t (nothing happened), or { ...t, to: screen name } to turn the page too. */
export function reduceTime(t, screen, a) {
  switch (a.type) {
    case 't.part':
      return screen === 'mach' && MACHINE_PARTS.includes(a.id) && !t.parts.includes(a.id) ? { ...t, parts: [...t.parts, a.id] } : t;
    case 't.apart':
      return screen === 'mach' && t.parts.length ? { ...t, parts: [] } : t;
    case 't.hue':
      return [0, 1, 2].includes(a.i) ? { ...t, hue: a.i } : t;
    case 't.name':
      return { ...t, name: text(a.text, 12) };
    case 't.fly':
      return screen === 'fly' && PLACES.includes(a.to) && a.to !== t.at ? fly(t, a.to) : t;
    case 't.home':
      return screen === 'fly' && t.at ? { ...t, at: null, m: null, n: t.n + 1 } : t;
    case 't.do': {
      if (screen !== 'fly' || !t.at) return t;
      const m = work(t.at, t.m, a);
      if (m === t.m) return t;
      const stamps = isDone(t.at, m) && !t.stamps.includes(t.at) ? [...t.stamps, t.at] : t.stamps;
      return { ...t, m, stamps };
    }
    case 't.lab':
      return screen === 'mind' && a.i === t.lab.length && a.i < EXAMPLES.length && PLACES[a.c] ? { ...t, lab: [...t.lab, a.c] } : t;
    case 't.fill':
      return screen === 'mind' && t.lab.length < EXAMPLES.length ? { ...t, lab: EXAMPLES.map(([, c], i) => t.lab[i] ?? c) } : t;
    case 't.train':
      return screen === 'mind' && t.lab.length === EXAMPLES.length ? { ...t, trained: true, ask: '' } : t;
    case 't.forget':
      return screen === 'mind' ? { ...t, lab: [], extra: [], trained: false, ask: '' } : t;
    case 't.ask':
      return screen === 'mind' && t.trained ? { ...t, ask: text(a.text, 36) } : t;
    case 't.teach':
      return screen === 'mind' && t.trained && t.ask && PLACES[a.c] && t.extra.length < 8 ? { ...t, extra: [...t.extra.filter(([x]) => x !== t.ask), [t.ask, a.c]] } : t;
    case 't.go':
      return screen === 'mind' && PLACES[a.c] ? { ...fly(t, PLACES[a.c]), to: 'fly' } : t;
    case 't.pick':
      if (!(a.i >= 0 && a.i < SLOTS[a.k])) return t;
      return { ...t, pr: { ...t.pr, [a.k]: t.pr[a.k] === a.i ? undefined : a.i } };
    case 't.film':
      return screen === 'film' && t.pr.where !== undefined ? { ...t, film: (t.film ?? 0) + 1 } : t;
    case 't.way':
      return a.id === null || WAYS.includes(a.id) ? { ...t, way: a.id } : t;
    default:
      return t;
  }
}

export const examplesOf = (t) => [...EXAMPLES.slice(0, t.lab.length).map(([x], i) => [x, t.lab[i]]), ...t.extra];
export const TIME_GUEST = ['t.part', 't.hue', 't.fly', 't.home', 't.do', 't.lab', 't.train', 't.ask', 't.teach', 't.go', 't.pick', 't.film', 't.way'];
