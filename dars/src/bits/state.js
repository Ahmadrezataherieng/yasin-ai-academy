// "Zero and one": Yasin builds a machine for secret messages. Its own part of
// the lesson state (state.b) and its actions ("b."). Pure, like ../state.js.
import { LAMPS, letterOf, numberOf, plain, skip, wordAt } from './letters.js';

export const BITS_SCREENS = ['wire', 'code', 'name', 'stamp', 'letter'];
export const GOALS = ['پ', 'ر', 'ن', 'ی']; // the last one does not fit on five lamps
export const NAME = 'یاسین';
export const MAX_WIRE = 5;
export const PICTURES = {
  smile: [0x3c, 0x42, 0xa5, 0x81, 0xa5, 0x99, 0x42, 0x3c],
  heart: [0x00, 0x66, 0xff, 0xff, 0xff, 0x7e, 0x3c, 0x18],
  cat: [0x81, 0xc3, 0xff, 0xdb, 0xff, 0xe7, 0x7e, 0x3c],
};

export const initialBits = () => ({
  n: 1, v: 0, // lamps on the board and the number they show
  m: ['نه', 'آره', '', ''], // his own messages
  full: false, // a third message, but only one lamp
  g: 0, six: false, // letter to build; is the sixth lamp there?
  word: '', wall: false, // letters that went through the wire; all of them at once?
  q: null, // a secret to read: {t: text, w: who wrote it (0 Yasin, 1 brother), i: letters read, no: wrong tries}
  pic: Array(8).fill(0), rgb: 3, // his seal: rows of the picture; 1 red, 2 green, 4 blue
  msg: '', // his secret letter
});

export const binary = (v, n = 8) => v.toString(2).padStart(n, '0');
export const lampsOf = (b, screen) => (screen === 'wire' ? b.n : screen === 'code' && !b.six ? LAMPS - 1 : LAMPS);
export const goalOf = (b) => numberOf(GOALS[b.g] ?? '');
export const solved = (b) => b.g < GOALS.length && b.v === goalOf(b);
/** All five lamps are on and it is still not enough. */
export const stuck = (b) => !b.six && b.g === GOALS.length - 1 && b.v === 31;
export const over = (q) => !!q && q.i >= q.t.length;
export const nextOfName = (b) => (NAME.startsWith(b.word) ? NAME[b.word.length] : undefined);

export const enterBits = (b, screen) => ({
  ...b, v: 0, q: null,
  ...(screen === 'wire' ? { n: 1, full: false } : screen === 'code' ? { g: 0, six: false } : screen === 'name' ? { word: '', wall: false } : {}),
});

const whole = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;
const secret = (text, w) => ({ t: text, w: w ? 1 : 0, i: 0, no: 0 });

export function reduceBits(b, screen, a) {
  const on = (...names) => names.includes(screen);
  switch (a.type) {
    case 'b.flip':
      if (screen === 'stamp') return whole(a.i, 0, 63) ? dot(b, a.i, !((b.pic[a.i >> 3] >> (a.i & 7)) & 1)) : b;
      if (!on('wire', 'code', 'name') || b.wall || b.q || !whole(a.i, 0, lampsOf(b, screen) - 1)) return b;
      return { ...b, v: b.v ^ (1 << a.i) };

    // ---- one wire, own messages ----
    case 'b.third':
      return screen === 'wire' && b.n === 1 ? { ...b, full: true } : b;
    case 'b.more':
      return screen === 'wire' && b.n < MAX_WIRE ? { ...b, n: b.n + 1, v: 0, full: false } : b;
    case 'b.less':
      return screen === 'wire' && b.n > 1 ? { ...b, n: b.n - 1, v: 0 } : b;
    case 'b.say': {
      const text = [...String(a.text ?? '').replace(/[\u0000-\u001f]/g, '').trim()].slice(0, 18).join('');
      const i = whole(a.i, 0, 3) ? a.i : b.m.indexOf('');
      return screen === 'wire' && b.n === 2 && text && i >= 0 ? { ...b, m: b.m.map((x, k) => (k === i ? text : x)), v: i } : b;
    }

    // ---- letters are numbers ----
    case 'b.next':
      return screen === 'code' && solved(b) && b.g < GOALS.length - 1 ? { ...b, g: b.g + 1, v: 0 } : b;
    case 'b.help': { // the biggest lamp that is still wrong
      const goal = screen === 'code' ? Math.min(goalOf(b), (1 << lampsOf(b, screen)) - 1) : screen === 'name' && !b.wall && !b.q ? numberOf(nextOfName(b) ?? '') : 0;
      const diff = goal && b.v ^ goal;
      return diff ? { ...b, v: b.v ^ (1 << (31 - Math.clz32(diff))) } : b;
    }
    case 'b.six':
      return screen === 'code' && stuck(b) ? { ...b, six: true, v: 0 } : b;

    // ---- his name goes through the wire, then a secret comes back ----
    case 'b.send': {
      if (screen !== 'name' || b.wall || b.q || !letterOf(b.v) || b.word.length >= 8) return b;
      const word = b.word + letterOf(b.v);
      return { ...b, word, v: 0, wall: word === NAME };
    }
    case 'b.rub':
      return screen === 'name' && b.word && !b.q ? { ...b, word: b.word.slice(0, -1), wall: false } : b;
    case 'b.wall':
      return screen === 'name' && b.word && !b.q ? { ...b, wall: true, v: 0 } : b;
    case 'b.clear':
      return screen === 'name' ? { ...b, word: '', wall: false, q: null, v: 0 } : b;
    case 'b.ask': {
      const text = plain(a.text);
      return screen === 'name' && text ? { ...b, q: secret(text, 1), wall: true, v: 0 } : b;
    }
    case 'b.guess': {
      if (!b.q || over(b.q) || !numberOf(a.ch)) return b;
      const { q } = b;
      return { ...b, q: a.ch === q.t[q.i] ? { ...q, i: skip(q.t, q.i + 1), no: 0 } : { ...q, no: q.no + 1 } };
    }
    case 'b.open':
      return b.q && !over(b.q) ? { ...b, q: { ...b.q, i: b.q.t.length, no: 0 } } : b;

    // ---- his seal ----
    case 'b.dot':
      return screen === 'stamp' && whole(a.i, 0, 63) ? dot(b, a.i, !!a.on) : b;
    case 'b.pic':
      return screen === 'stamp' ? { ...b, pic: [...(PICTURES[a.id] ?? Array(8).fill(0))] } : b;
    case 'b.rgb':
      return screen === 'stamp' && [1, 2, 4].includes(a.i) && b.rgb !== a.i ? { ...b, rgb: b.rgb ^ a.i } : b; // never quite dark

    // ---- his secret letter ----
    case 'b.letter': {
      const text = plain(a.text);
      return screen === 'letter' && text ? { ...b, msg: text, q: secret(text, a.w) } : b;
    }
    case 'b.again':
      return screen === 'letter' ? { ...b, msg: '', q: null } : b;
    default:
      return b;
  }
}

function dot(b, i, on) {
  const row = i >> 3;
  const now = on ? b.pic[row] | (1 << (i & 7)) : b.pic[row] & ~(1 << (i & 7));
  return now === b.pic[row] ? b : { ...b, pic: b.pic.map((x, r) => (r === row ? now : x)) };
}

/** What stands on the wall of lamps: [{ch, v, now}], or null if the switches are there. */
export function wallOf(b, screen) {
  if (b.q && !over(b.q)) {
    const [start, word] = wordAt(b.q.t, b.q.i);
    return word.map((ch, k) => ({ ch: start + k < b.q.i ? ch : '؟', v: numberOf(ch), now: start + k === b.q.i }));
  }
  if (screen !== 'name' || !b.wall) return null;
  return [...(b.q ? wordAt(b.q.t, b.q.t.length - 1)[1] : b.word)].map((ch) => ({ ch, v: numberOf(ch), now: false }));
}

export const BITS_GUEST = ['b.flip', 'b.third', 'b.more', 'b.say', 'b.next', 'b.help', 'b.six', 'b.send', 'b.rub', 'b.wall', 'b.clear', 'b.guess', 'b.dot', 'b.pic', 'b.rgb', 'b.letter', 'b.again'];
