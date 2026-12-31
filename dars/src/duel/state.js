// "The duel": Yasin against his brother with questions a school may ask. Its own
// part of the lesson state (state.d) and its actions (all start with "d."). Pure.
// Player 0 is Yasin, player 1 his brother.
import { SETS, CARDS } from './questions.js';

export const DUEL_SCREENS = ['ring', 'comp', 'ai', 'oral', 'cert'];
export const ORAL_TURNS = 6; // three cards for each; the rest only if they want
export const STARS = 3;

const fresh = () => ({ n: 0, lk: [null, null], open: false });
export const initialDuel = () => ({
  go: false, // the warm-up question is on the board
  r: [fresh(), fresh(), fresh()], // question number, locked answers, shown? for the three question screens
  x: [0, 0], // double points: 0 = still there, 1 = set on this question, 2 = used
  pts: [0, 0],
  c: null, // card in the oral round
  st: null, // stars for it
  used: [], // cards so far; even places belong to Yasin
  won: false, // the winner is known
});

const pair = (list, w, v) => list.map((x, i) => (i === w ? v : x));
/** Leaving a screen in the middle of a question gives the answers back. */
export const enterDuel = (d) => ({ ...d, r: d.r.map((r) => (r.open ? r : { ...r, lk: [null, null] })), won: false });

export const roundOf = (s) => SETS[s] ?? null;
export const question = (d, s) => SETS[s][d.r[s].n];
export const last = (d, s) => d.r[s].n >= SETS[s].length - 1;
export const picker = (d) => d.used.length % 2;
export const owner = (d) => (d.used.length - 1) % 2;
/** 0 or 1 = winner, 2 = both the same. */
export const winner = (d) => (d.pts[0] === d.pts[1] ? 2 : d.pts[0] > d.pts[1] ? 0 : 1);
const add = (pts, w, n) => pair(pts, w, Math.max(0, Math.min(99, pts[w] + n)));

export function reduceDuel(d, s, act) {
  const screen = DUEL_SCREENS[s];
  const set = SETS[s];
  const r = d.r[s];
  const put = (next) => ({ ...d, r: d.r.map((x, i) => (i === s ? { ...r, ...next } : x)) });
  const asking = !!set && !r.open && (screen !== 'ring' || d.go);
  const player = act.w === 0 || act.w === 1;
  switch (act.type) {
    case 'd.go':
      return screen === 'ring' && !d.go ? { ...d, go: true } : d;
    case 'd.lock':
      return asking && player && r.lk[act.w] === null && Number.isInteger(act.v) && act.v >= 0 && act.v < question(d, s).a.length ? put({ lk: pair(r.lk, act.w, act.v) }) : d;
    case 'd.free': // pressed the wrong one
      return asking && player && r.lk[act.w] !== null ? put({ lk: pair(r.lk, act.w, null) }) : d;
    case 'd.dbl':
      return asking && s > 0 && player && r.lk[act.w] === null && d.x[act.w] < 2 ? { ...d, x: pair(d.x, act.w, 1 - d.x[act.w]) } : d;
    case 'd.open': {
      if (!asking) return d;
      const next = put({ open: true });
      if (screen === 'ring') return next;
      for (const w of [0, 1]) if (r.lk[w] === question(d, s).r) next.pts = add(next.pts, w, d.x[w] === 1 ? 2 : 1);
      return { ...next, x: d.x.map((x) => (x === 1 ? 2 : x)) };
    }
    case 'd.next':
      return set && r.open && !last(d, s) ? put({ n: r.n + 1, lk: [null, null], open: false }) : d;
    case 'd.card':
      return screen === 'oral' && d.c === null && Number.isInteger(act.i) && CARDS[act.i] && !d.used.includes(act.i) && (act.w === undefined || act.w === picker(d)) ? { ...d, c: act.i, st: null, used: [...d.used, act.i] } : d;
    case 'd.star':
      return screen === 'oral' && d.c !== null && Number.isInteger(act.i) && act.i >= 0 && act.i <= STARS && act.i !== d.st ? { ...d, st: act.i, pts: add(d.pts, owner(d), act.i - (d.st ?? 0)) } : d;
    case 'd.back':
      return screen === 'oral' && d.c !== null && d.st !== null ? { ...d, c: null, st: null } : d;
    case 'd.win':
      return screen === 'cert' && !d.won ? { ...d, won: true } : d;
    case 'd.again':
      return initialDuel();
    default:
      return d;
  }
}

/** The judge's plus and minus. */
export const judged = (d, w, n) => ({ ...d, pts: add(d.pts, w, n) });

export const DUEL_GUEST = ['d.lock', 'd.dbl', 'd.card'];
