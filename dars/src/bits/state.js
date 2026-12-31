// "Zero and one": its own part of the lesson state (state.b) and its actions
// (all of them start with "b."). Pure, like ../state.js.
export const BITS_SCREENS = ['lamp', 'num', 'trick', 'char', 'pic'];
export const MAX_LAMPS = 8;
export const MAX_BYTES = 10;
/** [number to build, lamps on the board]; after the last one the board is free */
export const GOALS = [[3, 3], [6, 3], [13, 4], [21, 5], [100, 8]];
export const PICTURES = {
  smile: [0x3c, 0x42, 0xa5, 0x81, 0xa5, 0x99, 0x42, 0x3c],
  heart: [0x00, 0x66, 0xff, 0xff, 0xff, 0x7e, 0x3c, 0x18],
  cat: [0x81, 0xc3, 0xff, 0xdb, 0xff, 0xe7, 0x7e, 0x3c],
};

export const initialBits = () => ({
  n: 1, v: 0, // lamps on the board and the number they show
  g: 0, // goal of the number screen
  spill: false, // 255 + 1
  k: null, yes: 0, secret: false, // the magic trick: card, answers, told?
  word: '',
  pic: Array(8).fill(0), rgb: 3, // rows of the picture; 1 red, 2 green, 4 blue
  end: false,
});

export const bytesOf = (text) => [...new TextEncoder().encode(text)];
export const binary = (v, n = 8) => v.toString(2).padStart(n, '0');
export const lampsOf = (b, screen) => (screen === 'lamp' ? b.n : screen === 'num' ? (GOALS[b.g]?.[1] ?? 8) : 5);
export const solved = (b) => !!GOALS[b.g] && b.v === GOALS[b.g][0];
/** The 16 numbers of a magic card: all numbers up to 31 that need lamp k. */
export const cardOf = (k) => Array.from({ length: 31 }, (_, i) => i + 1).filter((x) => (x >> k) & 1);

export const enterBits = (b, screen) => (screen === 'num' ? { ...b, v: 0, g: 0, spill: false } : screen === 'lamp' ? { ...b, n: 1, v: 0 } : screen === 'trick' ? { ...b, k: null, yes: 0, secret: false } : { ...b, end: false });

const whole = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;

export function reduceBits(b, screen, a) {
  switch (a.type) {
    case 'b.flip':
      if (screen === 'pic') return whole(a.i, 0, 63) ? dot(b, a.i, !((b.pic[a.i >> 3] >> (a.i & 7)) & 1)) : b;
      if ((screen !== 'lamp' && screen !== 'num') || !whole(a.i, 0, lampsOf(b, screen) - 1)) return b;
      return { ...b, v: b.v ^ (1 << a.i), spill: false };
    case 'b.dot':
      return screen === 'pic' && whole(a.i, 0, 63) ? dot(b, a.i, !!a.on) : b;
    case 'b.more':
      return screen === 'lamp' && b.n < MAX_LAMPS ? { ...b, n: b.n + 1 } : b;
    case 'b.less':
      return screen === 'lamp' && b.n > 1 ? { ...b, n: b.n - 1, v: b.v & ((1 << (b.n - 1)) - 1) } : b;
    case 'b.next':
      return screen === 'num' && solved(b) ? { ...b, g: b.g + 1, v: 0 } : b;
    case 'b.help': { // the biggest lamp that is still missing (or the first wrong one)
      if (screen !== 'num' || !GOALS[b.g] || solved(b)) return b;
      const diff = b.v ^ GOALS[b.g][0];
      return { ...b, v: b.v ^ (1 << (31 - Math.clz32(diff))) };
    }
    case 'b.plus':
      return screen === 'num' && !GOALS[b.g] ? { ...b, v: (b.v + 1) & 255, spill: b.v === 255 } : b;
    case 'b.all':
      return screen === 'num' && !GOALS[b.g] ? { ...b, v: a.on ? 255 : 0, spill: false } : b;
    case 'b.trick':
      return screen === 'trick' ? { ...b, k: 0, yes: 0, secret: false } : b;
    case 'b.say':
      return screen === 'trick' && a.k === b.k && b.k < 5 ? { ...b, yes: a.on ? b.yes | (1 << b.k) : b.yes, k: b.k + 1 } : b;
    case 'b.secret':
      return screen === 'trick' && b.k === 5 ? { ...b, secret: true } : b;
    case 'b.key': {
      const ch = [...String(a.ch ?? '').replace(/[\u0000-\u001f<>&"]/g, '')][0];
      return screen === 'char' && ch && bytesOf(b.word + ch).length <= MAX_BYTES ? { ...b, word: b.word + ch } : b;
    }
    case 'b.word': {
      let word = '';
      for (const ch of String(a.text ?? '').replace(/[\u0000-\u001f<>&"]/g, '')) if (bytesOf(word + ch).length <= MAX_BYTES) word += ch;
      return screen === 'char' ? { ...b, word } : b;
    }
    case 'b.rub':
      return screen === 'char' ? { ...b, word: [...b.word].slice(0, -1).join('') } : b;
    case 'b.pic':
      return screen === 'pic' ? { ...b, pic: [...(PICTURES[a.id] ?? Array(8).fill(0))] } : b;
    case 'b.rgb':
      return screen === 'pic' && [1, 2, 4].includes(a.i) ? { ...b, rgb: b.rgb ^ a.i } : b;
    case 'b.end':
      return screen === 'pic' ? { ...b, end: !b.end } : b;
    default:
      return b;
  }
}

function dot(b, i, on) {
  const row = i >> 3;
  const now = on ? b.pic[row] | (1 << (i & 7)) : b.pic[row] & ~(1 << (i & 7));
  return now === b.pic[row] ? b : { ...b, pic: b.pic.map((x, r) => (r === row ? now : x)) };
}

export const BITS_GUEST = ['b.flip', 'b.dot', 'b.more', 'b.next', 'b.help', 'b.plus', 'b.trick', 'b.say', 'b.key', 'b.word', 'b.rub', 'b.pic', 'b.rgb'];
