// "The strange newspaper": its own part of the lesson state (state.p) and its
// actions (all of them start with "p."). Pure, like ../state.js.
// Yasin invents a creature, draws it, the big painter makes a photo of it, and
// the news of it is printed in his own newspaper.
import { INKS, READY, SEEDS, WORDS } from './words.js';
import { add, undo } from './ink.js';

export const PAINT_SCREENS = ['snow', 'find', 'make', 'news', 'check', 'gift'];
export const LEVELS = [860, 700, 500, 0]; // less and less snow
export const RIDDLES = [7, 5, 6]; // ready drawings in weights.js: bicycle, ice cream, fish
export const MAX_PICTURES = 4; // orders for the big painter in one lesson; all lessons share 24 a day
export const OWN = 'own'; // a blurred "photo" made in code from his drawing
export const RIGHT = [true, false, true]; // is the news true? see CLIPS in words.js
const INK_MAX = { snow: 900, make: 1900 }; // letters; a phone message has room for 4000
const ID = /^[0-9a-z]{6,16}$/;

export const initialPaint = () => ({
  ai: false, // is the big painter there?
  sk: [], sd: -1, hid: false, lv: 0, // secret drawing (or a ready one), under snow?, how often wiped
  w: -1, n: 0, // the small painter: word, which try
  bd: '', ad: '', nm: '', pen: 0, ink: [], ok: false, // his creature: animal, extra, name; the drawing, finished?
  pic: '', wish: '', // its picture, what he changed
  pl: '', dd: '', np: '', // the news: where, did what, the photo
  busy: null, no: 0, made: 0, fail: '', // who is being painted: 0 the creature, 1 the news photo
  c: 0, src: false, v: null, hits: 0, end: false, // news from the world: which one, source asked?, his answer
  st: false, // stamped
});
/** What survives when somebody visits another lesson in between. */
export const keepPaint = ({ ai, bd, ad, nm, ink, ok, pic, wish, pl, dd, np, made, no, st }) => ({ ...initialPaint(), ai, bd, ad, nm, ink, ok, pic, wish, pl, dd, np, made, no, st });

export function enterPaint(p, screen) {
  return {
    ...p, sk: [], hid: false, lv: 0, sd: -1, fail: '', busy: null, no: p.busy ? p.no + 1 : p.no,
    ...(screen === 'find' ? { w: -1, n: 0 } : {}), ...(screen === 'check' ? { c: 0, src: false, v: null, hits: 0, end: false } : {}),
  };
}

/** Where he is on the way to his creature and to its news. */
export const makeStep = (p) => (!p.bd ? 'bd' : !p.ad ? 'ad' : !p.nm ? 'nm' : !p.ok ? 'ink' : p.pic ? 'pic' : 'go');
export const newsStep = (p) => (!p.pl ? 'pl' : !p.dd ? 'dd' : p.np ? 'page' : 'go');
export const creature = (p) => ({ bd: p.bd || READY.bd, ad: p.ad || READY.ad, nm: p.nm || READY.nm, pl: p.pl || READY.pl, dd: p.dd || READY.dd, ink: p.ink.length ? p.ink : READY.ink });

const LONG = { bd: 18, ad: 24, nm: 12, pl: 20, dd: 26, wish: 40 };
export function tidy(text, what) {
  let x = String(text ?? '').replace(/[\u0000-\u001f<>&"|^]/g, ' ').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').replace(/[.،!؟\s]+$/, '').trim();
  if (what === 'bd') x = x.replace(/^(یه|یک) /, '');
  if (what === 'pl') x = x.replace(/^(توی?|تو) /, '');
  if (what === 'dd') x = x.replace(/^داشت /, '');
  return [...x].slice(0, LONG[what]).join('').trim();
}

const whole = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
const order = (p, i) => (p.busy !== null ? p : p.ai && p.made < MAX_PICTURES ? { ...p, busy: i, no: p.no + 1, made: p.made + 1, fail: '' } : { ...p, [i ? 'np' : 'pic']: OWN, fail: '' });

export function reducePaint(p, screen, act) {
  const on = (name) => screen === name;
  switch (act.type) {
    case 'p.ai':
      return typeof act.on === 'boolean' && act.on !== p.ai ? { ...p, ai: act.on } : p;
    case 'p.ink': {
      if (on('snow') ? p.hid : !on('make') || makeStep(p) !== 'ink') return p;
      const key = on('snow') ? 'sk' : 'ink';
      const list = add(p[key], on('snow') ? 0 : p.pen, act.d, act.n, INK_MAX[screen]);
      return list === p[key] ? p : { ...p, [key]: list };
    }
    case 'p.undo': {
      const key = on('snow') && !p.hid ? 'sk' : on('make') && makeStep(p) === 'ink' ? 'ink' : '';
      return key && p[key].length ? { ...p, [key]: undo(p[key]) } : p;
    }
    case 'p.hide': // his own drawing, or the next ready one
      if (!on('snow') || p.hid) return p;
      return { ...p, hid: true, lv: 0, sd: p.sk.length ? -1 : 0 };
    case 'p.wipe':
      return on('snow') && p.hid && p.lv < LEVELS.length - 1 ? { ...p, lv: p.lv + 1 } : p;
    case 'p.fresh': // a new sheet for the next secret drawing
      return on('snow') && p.hid && p.lv === LEVELS.length - 1 ? { ...p, sk: [], hid: false, lv: 0, sd: -1 } : p;
    case 'p.ready':
      return on('snow') && p.hid && p.lv === LEVELS.length - 1 ? { ...p, sk: [], lv: 0, sd: (p.sd + 1) % RIDDLES.length } : p;
    case 'p.say': // tells the small painter what to find
      if (!on('find') || !whole(act.i, WORDS.length - 1)) return p;
      return act.i === p.w ? { ...p, n: (p.n + 1) % SEEDS[act.i].length } : { ...p, w: act.i, n: 0 };
    case 'p.bd': case 'p.ad': case 'p.nm': case 'p.pl': case 'p.dd': {
      const key = act.type.slice(2);
      if ((on('make') ? makeStep(p) : on('news') ? newsStep(p) : '') !== key) return p;
      const text = tidy(act.text ?? READY[key], key);
      return text ? { ...p, [key]: text } : p;
    }
    case 'p.back': { // one step back, to change a word
      if (p.busy !== null) return p;
      if (on('make')) {
        const step = makeStep(p);
        if (step === 'bd') return p;
        return step === 'ad' ? { ...p, bd: '' } : step === 'nm' ? { ...p, ad: '' } : step === 'ink' ? { ...p, nm: '', ink: [] } : { ...p, ok: false, pic: '', wish: '', fail: '' };
      }
      if (on('news')) {
        const step = newsStep(p);
        return step === 'pl' ? p : step === 'dd' ? { ...p, pl: '' } : { ...p, dd: '', np: '', fail: '' };
      }
      return p;
    }
    case 'p.pen':
      return on('make') && whole(act.i, INKS.length - 1) && act.i !== p.pen ? { ...p, pen: act.i } : p;
    case 'p.ok': // without a drawing of his own the ready one is taken
      return on('make') && makeStep(p) === 'ink' ? { ...p, ok: true, ink: p.ink.length ? p.ink : READY.ink } : p;
    case 'p.paint':
      if (on('make') && p.ok) return order(p, 0);
      return on('news') && p.pl && p.dd ? order(p, 1) : p;
    case 'p.wish': { // the same creature, one thing different
      const text = tidy(act.text, 'wish');
      return on('make') && p.pic && text && p.busy === null && p.ai && p.made < MAX_PICTURES ? order({ ...p, wish: text }, 0) : p;
    }
    case 'p.pic': { // from the painter, or a file from the teacher window
      const i = act.i ?? (on('news') ? 1 : on('make') ? 0 : -1);
      if (!ID.test(act.id) || !(i === 0 ? p.ok : i === 1 && p.pl && p.dd)) return p;
      return { ...p, [i ? 'np' : 'pic']: act.id, busy: null, no: p.busy !== null && act.i === undefined ? p.no + 1 : p.no, fail: '' };
    }
    case 'p.own': // without the big painter
      if (on('make') && p.ok) return { ...p, pic: OWN, busy: null, no: p.no + 1, fail: '' };
      return on('news') && p.pl && p.dd ? { ...p, np: OWN, busy: null, no: p.no + 1, fail: '' } : p;
    case 'p.fail':
      return p.busy !== null ? { ...p, busy: null, fail: act.why === 'budget' ? 'budget' : 'ai' } : p;
    case 'p.src':
      return on('check') && !p.end && !p.src ? { ...p, src: true } : p;
    case 'p.vote':
      return on('check') && p.v === null && !p.end && typeof act.v === 'boolean' ? { ...p, v: act.v, hits: p.hits + (act.v === RIGHT[p.c]) } : p;
    case 'p.next':
      if (!on('check') || p.v === null || p.end) return p;
      return p.c < RIGHT.length - 1 ? { ...p, c: p.c + 1, src: false, v: null } : { ...p, end: true };
    case 'p.stamp':
      return on('gift') && !p.st ? { ...p, st: true } : p;
    default:
      return p;
  }
}

export const PAINT_GUEST = ['p.ink', 'p.undo', 'p.hide', 'p.wipe', 'p.fresh', 'p.ready', 'p.say', 'p.bd', 'p.ad', 'p.nm', 'p.pl', 'p.dd', 'p.back', 'p.pen', 'p.ok', 'p.paint', 'p.wish', 'p.own', 'p.src', 'p.vote', 'p.next', 'p.stamp'];
