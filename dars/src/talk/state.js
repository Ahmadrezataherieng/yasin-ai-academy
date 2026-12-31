// "How an AI talks": its own part of the lesson state (state.w) and its
// actions (all of them start with "w."). Pure, like ../state.js.
import { AMOUNTS, END, HEATS, MAX_GLUE, MAX_WORDS, chances, choose, dice, wordsOf } from './mind.js';

export const TALK_SCREENS = ['guess', 'read', 'write', 'piece', 'lie'];
export const RIDDLES = 3;
export const WATCH = ['یاسین', 'گربه', 'خیلی', 'توی'];
export const PLACES = ['ایران', 'ماه', 'اسپانیا', 'قرمه‌سبزی'];
export const TRUTH = [true, false, true, false]; // of the four claims in panel.js
export const MAX_OWN = 3;

export const initialTalk = () => ({
  k: 0, open: false, // riddles: which sentence, end shown?
  n: 0, q: 0, own: [], // read AMOUNTS[n] sentences; watched word (-1: first word of the newest own sentence)
  say: [], mem: 1, heat: 1, roll: 0, // the story, words it looks back, courage, which dice
  tx: '', glue: 0, // sentence in pieces, rules used
  who: '', more: false, quiz: -1, vote: null, hits: 0, end: false,
});

const FRESH = { guess: ['k', 'open'], read: ['n', 'q'], write: ['say', 'mem', 'heat', 'roll'], piece: ['tx', 'glue'], lie: ['who', 'more', 'quiz', 'vote', 'hits', 'end'] };
export function enterTalk(w, screen) {
  const fresh = initialTalk();
  return { ...w, end: false, ...Object.fromEntries(FRESH[screen].map((key) => [key, fresh[key]])) }; // his own sentences stay in the book
}

export const watched = (w) => (w.q < 0 ? wordsOf(w.own.at(-1))[0] : WATCH[w.q]) ?? WATCH[0];
export const ended = (w) => w.say.at(-1) === END || w.say.length >= MAX_WORDS;
export const optionsOf = (w, say = w.say) => chances(say, { own: w.own, memory: w.mem, heat: w.heat });

const whole = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
const tidy = (text, max) => [...String(text ?? '').replace(/[\u0000-\u001f<>&"|^]/g, '').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();
const roll = (w) => ({ ...w, say: [...w.say, choose(optionsOf(w), dice(w.roll, w.say.length))] });

export function reduceTalk(w, screen, act) {
  const on = (name) => screen === name;
  switch (act.type) {
    case 'w.open':
      if (!on('guess') || (w.open && w.k >= RIDDLES - 1)) return w;
      return w.open ? { ...w, k: w.k + 1, open: false } : { ...w, open: true };
    case 'w.read':
      return on('read') && w.n < AMOUNTS.length - 1 ? { ...w, n: w.n + 1 } : w;
    case 'w.watch':
      return on('read') && whole(act.i, w.own.length ? -1 : 0, WATCH.length - 1) ? { ...w, q: act.i } : w;
    case 'w.own': {
      const text = wordsOf(tidy(act.text, 40)).slice(0, 8).join(' ');
      if (!on('read') || !text || w.own.includes(text)) return w;
      return { ...w, n: AMOUNTS.length - 1, own: [...w.own, text].slice(-MAX_OWN), q: -1 };
    }
    case 'w.forget':
      return on('read') && w.own.length ? { ...w, own: w.own.slice(0, -1), q: w.own.length > 1 ? -1 : 0 } : w;
    case 'w.next':
      return on('write') && !ended(w) ? roll(w) : w;
    case 'w.run': {
      if (!on('write') || ended(w)) return w;
      let next = w;
      while (!ended(next)) next = roll(next);
      return next;
    }
    case 'w.pick':
      return on('write') && !ended(w) && optionsOf(w).some(([x]) => x === act.word) ? { ...w, say: [...w.say, act.word] } : w;
    case 'w.again':
      return on('write') ? { ...w, say: [], roll: w.roll + 1 } : w;
    case 'w.mem':
      return on('write') && whole(act.i, 1, 3) ? { ...w, mem: act.i, say: [] } : w;
    case 'w.heat':
      return on('write') && whole(act.i, 0, HEATS.length - 1) ? { ...w, heat: act.i, say: [] } : w;
    case 'w.glue':
      return on('piece') && whole(act.n, 0, MAX_GLUE) ? { ...w, glue: act.n } : w;
    case 'w.text': {
      const tx = tidy(act.text, 36);
      return on('piece') && wordsOf(tx).length ? { ...w, tx } : w;
    }
    case 'w.ask': {
      const who = tidy(wordsOf(act.text).filter((x) => !x.startsWith('پایتخت')).join(' '), 14);
      return on('lie') && who && w.quiz < 0 ? { ...w, who } : w;
    }
    case 'w.teach':
      return on('lie') && !w.more && w.quiz < 0 ? { ...w, more: true, who: 'اسپانیا' } : w;
    case 'w.quiz':
      if (!on('lie') || w.end || (w.quiz >= 0 && w.vote === null)) return w;
      return w.quiz >= TRUTH.length - 1 ? { ...w, end: true } : { ...w, quiz: w.quiz + 1, vote: null, hits: w.quiz < 0 ? 0 : w.hits };
    case 'w.vote':
      return on('lie') && w.quiz >= 0 && w.vote === null && typeof act.v === 'boolean' ? { ...w, vote: act.v, hits: w.hits + (act.v === TRUTH[w.quiz]) } : w;
    default:
      return w;
  }
}

export const TALK_GUEST = ['w.open', 'w.read', 'w.watch', 'w.own', 'w.next', 'w.run', 'w.pick', 'w.again', 'w.mem', 'w.heat', 'w.glue', 'w.text', 'w.ask', 'w.vote'];
