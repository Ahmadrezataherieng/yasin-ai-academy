// "His own AI": its own part of the lesson state (state.a) and its actions
// (all of them start with "a."). Pure, like ../state.js.
import { NONE, SIDE, boxed, brain, guess, isEmpty, isPacked, LONG, pack, seeded, unpack } from './mind.js';
import { POWERS, heart, sign } from './signs.js';

export const AI_SCREENS = ['sign', 'teach', 'fool', 'game', 'gift'];
export const PER_KIND = 6; // examples he can keep of each kind
export const ROUND = 6; // monsters in one game
export const SURE = 0.55; // below this the magic does not work
const EMPTY = () => Array(SIDE).fill(0);

export const initialAi = () => ({
  name: '', // the robot's name, chosen by Yasin
  sp: [], // the three powers he picked
  ex: [], // everything it may learn from: a digit (0..2 = his signs, 3 = none of them) and the packed drawing
  tr: 0, bx: false, // what the brain of now has learned from: the first `tr` examples, and the box?
  box: false, // the box with drawings of other people is open
  ver: 0, ok: 0, no: 0, // version of the brain, and how often this version was right or wrong
  st: 0, // how far the fooling has come, see `tell`
  v: null, // the last answer: [what it was, what it said]
  q: -1, // what the ready drawing on the glass really is
  od: -1, // the turned sign that fooled it: kind * 4 + quarter turns
  z: 0, // ready drawings so far: each one is a bit different
  ink: EMPTY(), // the drawing: 28 rows of 28 bits
  g: null, // the game: id, w = who plays, n = monster, hits, last = [number, spell or -1, 1 = right]
  best: [null, null], // last result of Yasin and of his brother
  end: false,
  gift: false, // somebody else opened his link
});

export const nameOf = (a) => a.name || 'ربات';
export const countOf = (a, k) => a.ex.filter((x) => +x[0] === k).length;
export const brainOf = (a) => brain(a.ex.slice(0, a.tr), a.bx);
export const sayOf = (a) => guess(brainOf(a), a.ink);
/** Has he given examples the brain has not learned from yet? */
export const hungry = (a) => a.ex.length > a.tr || a.box !== a.bx;
export const kindName = (a, k) => (k === NONE ? 'هیچ‌کدوم' : POWERS[a.sp[k]]?.name ?? '؟');
/** Which sign drives away monster number `n` of game `id`; never the same twice in a row. */
export function needOf(id, n) {
  const rnd = seeded(id * 31 + 7);
  let k = Math.floor(rnd() * 3);
  for (let i = 0; i < n; i++) k = (k + 1 + Math.floor(rnd() * 2)) % 3;
  return k;
}
export const walkTime = (n) => 17 - n * 1.2; // seconds until the monster is at the gate

/** Somebody jumped ahead: what is missing is filled in with ready signs. */
function ready(a, upto) {
  const sp = [...a.sp];
  for (let i = 0; sp.length < 3; i++) if (!sp.includes(i)) sp.push(i);
  const ex = [...a.ex];
  for (let k = ex.length; k < 3; k++) ex.push(`${k}${pack(sign(sp[k], k + 1))}`);
  const learned = upto === 'teach' || a.tr ? {} : { tr: ex.length, bx: a.box, ver: 1 };
  return { ...a, sp, ex, ...learned };
}
export function enterAi(a, screen) {
  const fresh = { ...a, ink: EMPTY(), q: -1, v: null, g: null, end: false, ...(screen === 'fool' ? { st: 0 } : {}) };
  return screen === 'sign' ? fresh : ready(fresh, screen);
}

/** A quarter turn to the left. */
const turned = (rows) => rows.map((_, y) => rows.reduce((sum, r, x) => sum | (((r >> y) & 1) << (SIDE - 1 - x)), 0));
/** One of his own signs, turned: the brain has never seen it like that. Takes the one that fools it most. */
function odd(a) {
  const all = [];
  for (let k = 0; k < 3; k++) {
    let rows = unpack(a.ex[a.ex.findIndex((x) => +x[0] === k)].slice(1));
    for (let t = 1; t < 4; t++) {
      rows = turned(rows);
      const { p, best } = guess(brainOf(a), rows);
      all.push({ od: k * 4 + t, k, rows, worse: a.st === 1 && a.od === k * 4 + t ? 9 : (best === k ? 0 : 1) + p[best] - p[k] });
    }
  }
  return all.sort((x, y) => y.worse - x.worse)[0];
}
const STRANGE = [() => boxed('house'), heart, () => boxed('key'), () => boxed('star', 1), () => boxed('umbrella')];

const whole = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
const clean = (a) => ({ ...a, ink: EMPTY(), q: -1 });

export function reduceAi(a, screen, act) {
  const on = (...names) => names.includes(screen);
  const drawn = !isEmpty(a.ink);
  const draws = on('teach', 'fool') || (on('sign') && a.sp.length > 0 && (a.ex.length < a.sp.length || a.ex.length >= 3)) || (on('game') && a.g && a.g.n < ROUND);
  switch (act.type) {
    case 'a.name': {
      const name = [...String(act.text ?? '').replace(/[\u0000-\u001f<>&"]/g, '').trim()].slice(0, 8).join('');
      return name === a.name ? a : { ...a, name };
    }
    // ---- his three signs ----
    case 'a.power':
      return on('sign') && whole(act.i, 0, POWERS.length - 1) && a.sp.length < 3 && a.ex.length === a.sp.length && !a.sp.includes(act.i) ? { ...clean(a), sp: [...a.sp, act.i] } : a;
    case 'a.keep':
      return on('sign') && drawn && a.ex.length < a.sp.length ? { ...clean(a), ex: [...a.ex, `${a.ex.length}${pack(a.ink)}`] } : a;
    case 'a.back':
      return on('sign') && a.sp.length && !a.tr ? { ...clean(a), sp: a.sp.slice(0, -1), ex: a.ex.slice(0, a.sp.length - 1) } : a;
    case 'a.fresh':
      return a.sp.length ? { ...initialAi(), name: a.name, best: a.best } : a;
    // ---- learning and testing ----
    case 'a.train':
      return on('teach', 'fool') && hungry(a) ? { ...clean(a), tr: a.ex.length, bx: a.box, ver: a.ver + 1, ok: 0, no: 0, v: null } : a;
    case 'a.tell': {
      if (!on('teach', 'fool') || !a.tr || !drawn || !whole(act.k, 0, on('fool') ? NONE : 2)) return a;
      const { best } = sayOf(a);
      const right = best === act.k;
      const room = countOf(a, act.k) < PER_KIND;
      const st = !on('fool') ? a.st : act.k === NONE ? (a.bx ? 4 : 3) : Math.max(a.st, Math.min(2, a.st + 1));
      return { ...clean(a), ok: a.ok + right, no: a.no + !right, v: [act.k, best], st, ex: room ? [...a.ex, `${act.k}${pack(a.ink)}`] : a.ex };
    }
    case 'a.box':
      return on('fool') && countOf(a, NONE) && !a.box ? { ...clean(a), box: true, v: null } : a;
    // ---- the glass ----
    case 'a.ink': {
      if (!draws || !Array.isArray(act.d) || act.d.length > 800) return a;
      const ink = [...a.ink];
      for (const i of act.d) if (whole(i, 0, SIDE * SIDE - 1)) ink[Math.floor(i / SIDE)] |= 1 << (SIDE - 1 - (i % SIDE));
      return ink.every((r, y) => r === a.ink[y]) ? a : { ...a, ink, q: -1 };
    }
    case 'a.clean':
      return drawn ? clean(a) : a;
    case 'a.sample': {
      if (!draws) return a;
      const next = { ...a, z: a.z + 1 };
      if (on('sign') && a.ex.length < a.sp.length) return { ...next, ink: sign(a.sp[a.ex.length], a.z + 1), q: a.ex.length };
      if (act.id === 'odd' && on('fool')) {
        const { k, rows, od } = odd(a);
        return { ...next, ink: rows, q: k, od };
      }
      if (act.id === 'strange' && on('fool')) return { ...next, ink: [...STRANGE[a.z % STRANGE.length]()], q: NONE };
      const k = a.g ? needOf(a.g.id, a.g.n) : a.z % 3;
      return { ...next, ink: sign(a.sp[k], a.z + 11), q: k };
    }
    // ---- the game ----
    case 'a.go':
      return on('game') && whole(act.w, 0, 1) ? { ...clean(a), g: { id: (a.g?.id ?? a.z * 7) + 1, w: act.w, n: 0, hits: 0, last: [0, -1, 0] } } : a;
    case 'a.cast': {
      if (!on('game') || !a.g || act.id !== a.g.id || act.n !== a.g.n || a.g.n >= ROUND || !drawn) return a;
      const { best, p } = sayOf(a);
      const spell = best === NONE || p[best] < SURE ? -1 : best;
      const hit = spell === needOf(a.g.id, a.g.n);
      return after({ ...clean(a), g: { ...a.g, n: a.g.n + hit, hits: a.g.hits + hit, last: [a.g.last[0] + 1, spell, +hit] } });
    }
    case 'a.miss':
      return on('game') && a.g && act.id === a.g.id && act.n === a.g.n && a.g.n < ROUND ? after({ ...clean(a), g: { ...a.g, n: a.g.n + 1, last: [a.g.last[0] + 1, -2, 0] } }) : a;
    case 'a.stop':
      return on('game') && a.g ? { ...clean(a), g: null } : a;
    case 'a.end':
      return on('gift') ? { ...a, end: !a.end } : a;
    case 'a.load': {
      const old = readBrain(act.code);
      return old ? { ...a, ...old, ink: EMPTY(), q: -1, v: null, g: null, ok: 0, no: 0 } : a;
    }
    default:
      return a;
  }
}
const after = (a) => (a.g.n < ROUND ? a : { ...a, best: a.best.map((x, w) => (w === a.g.w ? a.g.hits : x)) });

// ---- the whole AI as a link: not a picture of it, but everything it has learned from ----
export const brainCode = (a) => `1.${a.sp.join('')}${a.bx ? 1 : 0}.${a.ex.slice(0, a.tr).join('')}.${encodeURIComponent(nameOf(a))}`;
export function readBrain(code) {
  const [format, head, all, ...rest] = String(code ?? '').split('.');
  const size = LONG + 1;
  if (format !== '1' || !/^[0-5]{3}[01]$/.test(head) || new Set(head.slice(0, 3)).size < 3 || !all || all.length % size) return null;
  const ex = Array.from({ length: all.length / size }, (_, i) => all.slice(i * size, (i + 1) * size));
  if (ex.length < 3 || ex.length > PER_KIND * 4 || !ex.every((x) => /^[0-3]/.test(x) && isPacked(x.slice(1))) || [0, 1, 2].some((k) => !ex.some((x) => +x[0] === k))) return null;
  let name = 'ربات';
  try {
    name = decodeURIComponent(rest.join('.'));
  } catch {}
  const bx = head[3] === '1';
  return { ...reduceAi(initialAi(), '', { type: 'a.name', text: name }), sp: [...head.slice(0, 3)].map(Number), ex, tr: ex.length, bx, box: bx, ver: 1 };
}
export const brainLink = (a) => `${/^https?:$/.test(location.protocol) ? location.origin : 'https://dars.ahmadreza.de'}/#jadu=${brainCode(a)}`;

export const AI_GUEST = ['a.name', 'a.power', 'a.keep', 'a.back', 'a.train', 'a.tell', 'a.box', 'a.ink', 'a.clean', 'a.sample', 'a.go', 'a.cast', 'a.miss'];
