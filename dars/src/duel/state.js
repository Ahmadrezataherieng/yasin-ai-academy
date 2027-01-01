// "The duel": Yasin against his brother. Nobody reads a, b, c: both do the same
// task at the same time, then Yasin picks questions for his brother. The app knows every answer. Its own part of the
// lesson state (state.d), its actions start with "d.". Pure.
// Player 0 is Yasin, player 1 his brother.
import { SETS, CARDS, BANK, POOLS } from './questions.js';
import { WILD_GUEST, initialWild, reduceWild } from '../extra/wild.js';

export const DUEL_SCREENS = ['ring', 'comp', 'ai', 'trap', 'wild', 'oral', 'cert'];
export const ORAL_TURNS = 4; // two cards for each; the rest only if they want
export const STARS = 3;
export const MAX_Q = 5; // questions in his own quiz
export const OFFER = 3; // how many he can choose from
export const MIN_Q = 3; // enough for a link
const MAX_TEXT = 60; // in old links
/** How long a player has to wait, in ms: his brother at the start of a task, anybody after a wrong tap. */
export const WAIT = { 1: 5000, 2: 2500 };

const fresh = (n = 0) => ({
  n, // task
  on: false, // running? Before that only the question is there
  h: [0, 0], // what each has done: lamps and finds are bits, steps are a number
  no: [-1, -1], // last wrong tap
  got: [0, 0], // 1 = was first, 2 = came second
  open: false,
});
export const initialDuel = () => ({
  ver: 3, // an old duel in a browser is not continued
  pool: null, // what is in the pool
  r: [null, fresh(), fresh()], // by screen
  cold: [0, 0], // 1 = waits at the start, 2 = tapped something wrong; see clock.js
  pts: [0, 0],
  q: [], // his quiz: { i: place in BANK, g: what his brother said }
  see: false, // the answer of the last question is on the screen
  id: 0, // from here on questions are offered
  m: initialWild(), // the creativity round, see ../extra/wild.js
  c: null, // card in the oral round
  told: false, // the card has been explained, now the question about it
  st: null, // stars for it, from the answer (d.reply)
  used: [], // cards so far; even places belong to Yasin
  won: false, // the winner is known
});
export const keepDuel = (saved) => (saved?.ver === 3 ? { ...initialDuel(), ...saved } : initialDuel());

const pair = (list, w, v) => list.map((x, i) => (i === w ? v : x));
const rest = { cold: [0, 0] };
/** Leaving a screen in the middle of a task starts the task again. */
export const enterDuel = (d) => ({ ...d, ...rest, r: d.r.map((r) => (!r || r.open ? r : fresh(r.n))), won: false });

export const taskOf = (d, s) => SETS[DUEL_SCREENS[s]]?.[d.r[s].n] ?? null;
export const last = (d, s) => d.r[s].n >= SETS[DUEL_SCREENS[s]].length - 1;
export const picker = (d) => d.used.length % 2;
export const owner = (d) => (d.used.length - 1) % 2;
/** 0 or 1 = winner, 2 = both the same. */
export const winner = (d) => (d.pts[0] === d.pts[1] ? 2 : d.pts[0] > d.pts[1] ? 0 : 1);
/** The question his brother has to answer now, or null. */
export const asked = (d) => (d.q.length && d.q.at(-1).g === null ? d.q.at(-1) : null);
/** The questions he can choose from now (places in BANK). */
export const offers = (d) => BANK.map((_, i) => (d.id + i) % BANK.length).filter((i) => !d.q.some((x) => x.i === i)).slice(0, OFFER);
export const right = (x) => x.g === BANK[x.i].ok;
/** What Yasin taps on a card: after his own explanation, or the mistake of his brother. */
export const checkOf = (d) => CARDS[d.c][owner(d) ? 'catch' : 'check'];
const limit = (n) => Math.max(0, Math.min(99, n));
const add = (pts, w, n) => pair(pts, w, limit(pts[w] + n));
/** Stars for Yasin's card are his points. On his brother's card: 3 = Yasin found the mistake. */
const prize = (w, st) => (w === 0 ? [st, 0] : st ? [2, 0] : [0, 2]);

export const LAMPS = [16, 8, 4, 2, 1];
/** One tap on a task. h = what is done so far. Also used by the quiz page. */
export function move(x, h, i) {
  if (x.kind === 'lamps') {
    if (!LAMPS[i]) return null;
    h ^= LAMPS[i];
    return { h, done: h === x.v };
  }
  if (!x.a[i]) return null;
  if (x.kind === 'pick') {
    if (!x.ok.includes(i)) return { miss: true };
    if (h & (1 << i)) return null;
    h |= 1 << i;
    return { h, done: x.ok.every((k) => h & (1 << k)) };
  }
  if (x.seq.indexOf(i) < h) return null;
  return x.seq[h] === i ? { h: h + 1, done: h + 1 === x.seq.length } : { miss: true };
}
/** [how many are done, how many there are] */
export const progress = (x, h) => (x.kind === 'lamps' ? [h, x.v] : x.kind === 'pick' ? [x.ok.filter((k) => h & (1 << k)).length, x.ok.length] : [h, x.seq.length]);

export const tidy = (text) => [...String(text ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/ +/g, ' ').trim()].slice(0, MAX_TEXT).join('').trim();

function race(d, s, act) {
  const r = d.r[s];
  const x = taskOf(d, s);
  const put = (next, more = {}) => ({ ...d, ...more, r: pair(d.r, s, { ...r, ...next }) });
  switch (act.type) {
    case 'd.start':
      return r.on ? d : put({ on: true }, { cold: [0, 1] });
    case 'd.tap': {
      const { w, i } = act;
      if (!r.on || r.open || ![0, 1].includes(w) || d.cold[w] || r.got[w]) return d;
      const m = move(x, r.h[w], i);
      if (!m) return d;
      if (m.miss) return put({ no: pair(r.no, w, i) }, { cold: pair(d.cold, w, 2) });
      const next = { h: pair(r.h, w, m.h), no: pair(r.no, w, -1) };
      if (!m.done) return put(next);
      const place = r.got[1 - w] ? 2 : 1;
      // when Yasin has it, the task is over; when his brother is first, Yasin still finishes it
      return put({ ...next, got: pair(r.got, w, place), open: w === 0 }, { pts: add(d.pts, w, place === 1 ? 2 : 1), ...(w === 0 ? rest : {}) });
    }
    case 'd.open':
      return r.on && !r.open ? put({ open: true }, rest) : d;
    case 'd.next':
      return r.open && !last(d, s) ? { ...d, ...rest, r: pair(d.r, s, fresh(r.n + 1)) } : d;
    default:
      return d;
  }
}

function trap(d, act) {
  const free = !asked(d) && !d.see && d.q.length < MAX_Q;
  const now = offers(d);
  const on = (now.at(-1) + 1) % BANK.length;
  switch (act.type) {
    case 'd.on':
      return d.see && d.q.length < MAX_Q ? { ...d, see: false } : d;
    case 'd.more':
      return free ? { ...d, id: on } : d;
    case 'd.ask':
      return free && now.includes(act.i) ? { ...d, q: [...d.q, { i: act.i, g: null }], id: on } : d;
    case 'd.guess': {
      const q = asked(d);
      if (!q || !Number.isInteger(act.i) || !BANK[q.i].a[act.i]) return d;
      const said = { ...q, g: act.i };
      return { ...d, see: true, q: [...d.q.slice(0, -1), said], pts: right(said) ? add(d.pts, 1, 1) : add(d.pts, 0, 2) };
    }
    default:
      return d;
  }
}

export function reduceDuel(d, s, act) {
  const screen = DUEL_SCREENS[s];
  if (act.type === 'd.again') return initialDuel();
  if (act.type === 'd.warm') return d.cold[act.w] ? { ...d, cold: pair(d.cold, act.w, 0) } : d;
  if (SETS[screen]) return race(d, s, act);
  if (screen === 'trap') return trap(d, act);
  if (screen === 'wild') {
    const now = reduceWild(d.m, act);
    return now ? { ...d, m: now.m, pts: d.pts.map((p, i) => limit(p + now.add[i])) } : d;
  }
  switch (act.type) {
    case 'd.pool':
      return screen === 'ring' && POOLS[act.i] && act.i !== d.pool ? { ...d, pool: act.i } : d;
    case 'd.card':
      return screen === 'oral' && d.c === null && Number.isInteger(act.i) && CARDS[act.i] && !d.used.includes(act.i) && (act.w === undefined || act.w === picker(d)) ? { ...d, c: act.i, told: false, st: null, used: [...d.used, act.i] } : d;
    case 'd.told':
      return screen === 'oral' && d.c !== null && !d.told ? { ...d, told: true } : d;
    case 'd.reply': { // the app counts: 3 = right, 1 = he tried, 0 = his brother got away
      if (screen !== 'oral' || !d.told || d.st !== null || !Number.isInteger(act.i) || !checkOf(d).a[act.i]) return d;
      const w = owner(d);
      const st = act.i === checkOf(d).ok ? STARS : w ? 0 : 1;
      const now = prize(w, st);
      return { ...d, st, pts: d.pts.map((p, i) => limit(p + now[i])) };
    }
    case 'd.back':
      return screen === 'oral' && d.c !== null && d.st !== null ? { ...d, c: null, told: false, st: null } : d;
    case 'd.win':
      return screen === 'cert' && !d.won ? { ...d, won: true } : d;
    default:
      return d;
  }
}

/** The judge's plus and minus. */
export const judged = (d, w, n) => ({ ...d, pts: add(d.pts, w, n) });

export const DUEL_GUEST = ['d.pool', 'd.tap', 'd.card', 'd.told', 'd.reply', 'd.on', 'd.more', 'd.ask', ...WILD_GUEST];

// ---- his own quiz as a link: 2.<base64url of name and places in BANK> ----
// Older links, 1.<name and sentences, each with + or - in front>, must keep working.

const HOME = 'https://dars.ahmadreza.de/';
/** q = list of { i } */
export function quizCode({ name, q }) {
  const text = [name, q.map((x) => x.i).join()].join('\n');
  return `2.${btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
export const quizLink = (quiz) => `${/^https?:$/.test(globalThis.location?.protocol ?? '') && !/^(127\.|localhost)/.test(location.hostname) ? location.origin + '/' : HOME}#mosabeghe=${quizCode(quiz)}`;
export const cleanName = (name) => [...tidy(name)].slice(0, 14).join('').trim();
/** -> { name, q: [{ t, a, ok, w }] } or null */
export function readQuiz(code) {
  try {
    const [, kind, body] = String(code).match(/^([12])\.([\w-]{4,1400})$/);
    const text = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(body.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
    const [name, ...list] = text.split('\n');
    const q = kind === '2'
      ? list[0].split(',').map((i) => (/^\d+$/.test(i) ? BANK[i] : null))
      : list.map((x) => (/^[+-]/.test(x) && tidy(x.slice(1)) ? { t: tidy(x.slice(1)), a: ['راسته', 'دروغه'], ok: x[0] === '+' ? 0 : 1, w: '' } : null));
    return q.length >= 1 && q.length <= MAX_Q && q.every(Boolean) && new Set(q).size === q.length ? { name: cleanName(name) || 'یه دوست', q } : null;
  } catch {
    return null;
  }
}
