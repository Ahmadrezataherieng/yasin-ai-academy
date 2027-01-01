// "The robot that talks": its own part of the lesson state (state.w) and its
// actions (all of them start with "w."). Pure, like ../state.js. Recorded
// pieces are only names here; the sound travels beside (../media.js).
import { COLS, GO, LINES, READY, bookOf, dice, inBook, invented, lineOf, nextPiece, slotOf, slotsOf } from './mind.js';
import { judge, odd, oddOne } from './sense.js';

export const TALK_SCREENS = ['guess', 'book', 'voice', 'talk', 'sense', 'fake', 'gift'];
export const RIDDLES = 2;
export const TRAPS = 3;
export const MAX_PIECE = 16; // letters
const ID = /^[0-9a-z]{6,16}$/;

export const initialTalk = () => ({
  k: 0, open: false, // half sentences: which one, end shown?
  bk: [], // the book: who, where, did what, who, where, …
  vo: [], rec: -1, // recorded pieces by slot: [name, from, to]; the slot somebody is recording
  say: [], no: 0, like: [], made: 0, ok: null, // the sentence he is saying, which try, liked ones, how many so far, does it make sense to him?
  odd: null, tap: -1, // the strange sentence for the smarter robot, the piece he blames
  ask: false, tn: 0, trap: null, fool: 0, end: false, safe: false, // what it cannot know; traps for the brother
  film: 0, done: 0, gift: false,
});
const calm = { rec: -1, say: [], ok: null, tap: -1, ask: false, film: 0 };
export function enterTalk(w, screen) {
  if (screen === 'sense') return { ...w, ...calm, no: w.no + 1, odd: w.odd && odd(judge(w, w.odd)) ? w.odd : oddOne(w, w.no + 1) };
  return { ...w, ...calm, no: w.no + 1, ...(screen === 'guess' ? { k: 0, open: false } : {}), ...(screen === 'fake' ? { trap: null, tn: 0, fool: 0, end: false, safe: false } : {}) };
}
/** What survives when somebody visits another lesson in between. */
export const keepTalk = ({ bk, vo, like }) => ({ ...initialTalk(), bk, vo, like });

export const full = (w) => w.bk.length >= LINES * COLS;
/** All slots that need a voice, in the order he says them. */
export function wanted(w) {
  const book = bookOf(w);
  return [0, GO, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => i === GO || slotOf(book, i) === i);
}
export const missing = (w) => wanted(w).filter((i) => !w.vo[i]);

/** One blank of the book, without what the sentence says anyway. */
export function tidy(text, col) {
  let x = String(text ?? '').replace(/[\u0000-\u001f<>&"|^.،!؟]/g, ' ').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
  if (col === 1) x = x.replace(/^(رفت )?(توی?|تو) /, '');
  if (col === 2) x = x.replace(/^و /, '');
  return [...x].slice(0, MAX_PIECE).join('').trim();
}

export function reduceTalk(w, screen, act) {
  const on = (name) => screen === name;
  switch (act.type) {
    case 'w.open':
      if (!on('guess') || (w.open && w.k >= RIDDLES - 1)) return w;
      return w.open ? { ...w, k: w.k + 1, open: false } : { ...w, open: true };
    case 'w.put':
    case 'w.ready': {
      if (!on('book') || full(w)) return w;
      const i = w.bk.length;
      const text = act.type === 'w.ready' ? READY[i] : tidy(act.text, i % COLS);
      return text ? { ...w, bk: [...w.bk, text] } : w;
    }
    case 'w.undo': {
      if (!on('book') || !w.bk.length) return w;
      const bk = w.bk.slice(0, -1);
      return { ...w, bk, like: [], odd: null, vo: w.vo.map((v, i) => (i === GO || i < bk.length ? v : 0)) };
    }
    case 'w.rec':
      return on('voice') && Number.isInteger(act.i) && act.i >= -1 && act.i <= GO ? { ...w, rec: act.i } : w;
    case 'w.voice': {
      const [a, b] = [+act.a, +act.b];
      if (!ID.test(act.id) || !(act.i >= 0 && act.i <= GO) || !(a >= 0 && b - a > 0.05 && b - a < 6)) return w;
      return { ...w, vo: Array.from({ length: GO + 1 }, (_, i) => (i === act.i ? [act.id, Math.round(a * 100) / 100, Math.round(b * 100) / 100] : w.vo[i] || 0)) };
    }
    case 'w.mute':
      return on('voice') ? { ...w, rec: -1, vo: [] } : w;
    case 'w.next':
      return on('talk') && w.say.length < COLS ? added(w, nextPiece(w, w.say.length, dice(w.no, w.say.length))) : w;
    case 'w.pick':
      return on('talk') && w.say.length < COLS && slotsOf(bookOf(w), w.say.length).includes(act.i) ? added(w, act.i) : w;
    case 'w.run': {
      if (!on('talk')) return w;
      let next = w.say.length < COLS ? w : { ...w, say: [], ok: null, no: w.no + 1 };
      if (!next.say.length) next = { ...next, say: [] };
      while (next.say.length < COLS) next = added(next, nextPiece(next, next.say.length, dice(next.no, next.say.length)));
      return next;
    }
    case 'w.again':
      return on('talk') && w.say.length ? { ...w, say: [], ok: null, no: w.no + 1 } : w;
    case 'w.sure': // does the sentence make sense? He is the judge
      if (!on('talk') || w.say.length < COLS || w.ok !== null || typeof act.v !== 'boolean' || inBook(w, w.say)) return w;
      return { ...w, ok: act.v, odd: act.v ? w.odd : w.say };
    case 'w.tap':
      return on('sense') && w.odd && w.tap < 0 && [0, 1, 2].includes(act.i) ? { ...w, tap: act.i } : w;
    case 'w.other':
      return on('sense') && w.tap >= 0 ? { ...w, no: w.no + 1, tap: -1, odd: oddOne(w, w.no + 1, w.odd) } : w;
    case 'w.like':
      return on('talk') && w.say.length === COLS && !liked(w) && (w.ok !== null || inBook(w, w.say)) ? { ...w, like: [...w.like, w.say].slice(-4) } : w;
    case 'w.ask': {
      if (!on('fake') || w.ask) return w;
      const say = [0, 1, 2].map((c) => (c ? nextPiece(w, c, dice(w.no, c)) : 0));
      return { ...w, ask: true, say: inBook(w, say) ? [0, ...(invented(w, w.no) ?? say).slice(1)] : say };
    }
    case 'w.trap': {
      if (!on('fake') || !w.ask || w.end || typeof act.v !== 'boolean' || (w.trap && w.trap.a === null)) return w;
      if (w.tn >= TRAPS) return w;
      const no = w.no + 1;
      const line = (Math.floor(dice(no, 5) * LINES) + w.tn) % LINES;
      const made = act.v ? null : invented(w, no);
      return { ...w, no, tn: w.tn + 1, trap: { v: !made, s: made ?? lineOf(bookOf(w), line), a: null } };
    }
    case 'w.vote':
      if (!on('fake') || !w.trap || w.trap.a !== null || typeof act.v !== 'boolean') return w;
      return { ...w, trap: { ...w.trap, a: act.v }, fool: w.fool + (act.v !== w.trap.v) };
    case 'w.end':
      return on('fake') && w.ask && !w.end && w.trap?.a !== null ? { ...w, end: true } : w;
    case 'w.safe':
      return on('fake') && w.end && !w.safe ? { ...w, safe: true } : w;
    case 'w.film':
      return on('gift') ? { ...w, no: w.no + 1, film: w.no + 1 } : w;
    case 'w.stop':
      return w.film && (!act.id || act.id === w.film) ? { ...w, film: 0, done: act.id ? w.film : 0 } : w; // with an id: it was over by itself
    default:
      return w;
  }
}
const added = (w, i) => ({ ...w, say: [...w.say, i], made: w.made + (w.say.length === COLS - 1 && !inBook(w, [...w.say, i]) ? 1 : 0) });
export const liked = (w) => w.like.some((x) => x.join() === w.say.join());

export const TALK_GUEST = ['w.open', 'w.put', 'w.ready', 'w.undo', 'w.rec', 'w.voice', 'w.mute', 'w.next', 'w.pick', 'w.run', 'w.again', 'w.like', 'w.sure', 'w.tap', 'w.other', 'w.ask', 'w.trap', 'w.vote', 'w.safe', 'w.film', 'w.stop'];

// ---- the link: format 1 = the robot's name and the twelve pieces ----
const HOME = 'https://dars.ahmadreza.de/';
export function radioCode(w, name) {
  const bytes = new TextEncoder().encode([name, ...bookOf(w)].join('\n'));
  return `1.${btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
export const radioLink = (w, name) => `${HOME}#radio=${radioCode(w, name)}`;
export function readRadio(code) {
  try {
    const [, body] = String(code).match(/^1\.([\w-]{20,900})$/);
    const text = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(body.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
    const [name, ...bk] = text.split('\n');
    const clean = bk.map((x, i) => tidy(x, i % COLS));
    return bk.length === LINES * COLS && clean.every(Boolean) ? { name: [...tidy(name, 0)].slice(0, 8).join(''), bk: clean } : null;
  } catch {
    return null;
  }
}
