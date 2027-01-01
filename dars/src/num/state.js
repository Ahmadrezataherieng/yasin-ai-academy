// "The numbers of the computer": why 1, 2, 4, 8, up to byte and terabyte. Its own
// part of the lesson state (state.n) and its actions ("n."). Pure, like ../state.js.
export const NUM_SCREENS = ['grow', 'ten', 'scale', 'make', 'byte', 'color', 'fold', 'phone', 'units', 'badge'];
/** What the next lamp could be worth: too small, right, too big. */
export const CHOICES = [[1, 2, 3], [3, 4, 5], [7, 8, 9]];
export const JUMPS = [1, 2, 4, 9, 10, 16]; // where counting gets interesting
export const THINGS = [{ name: 'هندونه', kg: 5 }, { name: 'توپِ بولینگ', kg: 7 }, { name: 'هدیه', kg: 13 }];
export const TASKS = [[3, 6], [4, 13], [8, 100]]; // lamps, number
export const SHELF = [[64, 128, 100, 256], [512, 700, 256, 1024], [128, 256, 512, 1024]]; // the last one has no fake
export const PAINTS = { 'نارنجی': [255, 128, 0], 'زرد': [255, 255, 0], 'بنفش': [128, 0, 255] };
export const LAST_UNIT = 5;
/** A sheet of paper, 0.1 mm, and how high it gets when it is folded this often. */
export const MARKS = [[7, 'کلفتیِ انگشت'], [10, 'یه لیوان'], [14, 'قدِ یه آدم'], [20, 'یه ساختمونِ سی طبقه'], [23, 'بلندترین برجِ دنیا'], [27, 'بالاتر از هواپیما'], [30, 'فضا'], [42, 'از ماه هم رد شد']];
export const MOON = 42;
export const metres = (h) => 2 ** h / 10000;

export const initialNum = () => ({
  w: [1], v: 0, t: null, ask: false, // lamps that stay, what is lit, the lamp on trial, was there a number too big?
  x: 0, // the counter
  g: 0, own: null, no: 0, // task, his own number, wrong tries
  boom: false, // a byte has run over
  rgb: [255, 128, 0], // his colour: three bytes
  h: 0, // how often the paper was folded
  hit: null, // the phone he chose
  u: 0, // bit, byte, … terabyte
  id: null, nm: 'یاسین', // his card
});

export const sum = (list) => list.reduce((a, b) => a + b, 0);
export const isPower = (x) => x > 0 && (x & (x - 1)) === 0;
/** In how many ways do these lamps make 0, 1, 2, …? */
export function ways(w) {
  const out = Array(sum(w) + 1).fill(0);
  for (let m = 0; m < 1 << w.length; m++) out[sum(w.filter((_, i) => (m >> i) & 1))]++;
  return out;
}
/** What each lamp on the board is worth, the smallest first. */
export function lampsOf(n, screen) {
  const row = (k) => Array.from({ length: k }, (_, i) => 1 << i);
  if (screen === 'grow') return n.t ? [...n.w, n.t] : n.w;
  if (screen === 'ten') return row(5);
  if (screen === 'scale') return row(4);
  if (screen === 'make') return row(TASKS[n.g]?.[0] ?? 8);
  return screen === 'byte' ? row(8) : [];
}
export const shown = (n, screen) => sum(lampsOf(n, screen).filter((_, i) => (n.v >> i) & 1));
export const goalOf = (n, screen) => (screen === 'scale' ? THINGS[n.g].kg : screen === 'make' ? TASKS[n.g]?.[1] ?? n.own : null);
export const solved = (n, screen) => goalOf(n, screen) !== null && n.v === goalOf(n, screen);
export const fakeOf = (g) => SHELF[g].findIndex((x) => !isPower(x));
export const caught = (n) => n.g < SHELF.length - 1 && n.hit === fakeOf(n.g);

/** «۱۲۳», "123" -> 123; what is not a number -> null */
export function toNumber(text) {
  const s = String(text ?? '').trim().replace(/[۰-۹٠-٩]/g, (c) => c.charCodeAt(0) & 15);
  return /^\d{1,9}$/.test(s) ? +s : null;
}

export const enterNum = (n, screen) => ({
  ...n, v: 0, t: null, g: 0, no: 0, hit: null, boom: false, own: null,
  ...(screen === 'grow' ? { w: [1], ask: false } : screen === 'ten' ? { x: 0 } : screen === 'fold' ? { h: 0 } : screen === 'units' ? { u: 0 } : {}),
});

const whole = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;

export function reduceNum(n, screen, a) {
  switch (a.type) {
    case 'n.flip': {
      if (screen === 'color') return whole(a.i, 0, 23) ? { ...n, rgb: n.rgb.map((x, r) => (r === a.i >> 3 ? x ^ (1 << (a.i & 7)) : x)) } : n;
      if (!whole(a.i, 0, lampsOf(n, screen).length - 1)) return n;
      if (screen === 'ten') return { ...n, x: n.x ^ (1 << a.i) };
      if (screen === 'make' && goalOf(n, screen) === null) return n; // he has to write a number first
      return { ...n, v: n.v ^ (1 << a.i), boom: false };
    }
    // ---- what must the next lamp be worth? ----
    case 'n.ask':
      return screen === 'grow' && !n.ask ? { ...n, ask: true, v: 1 } : n;
    case 'n.try':
      return screen === 'grow' && n.ask && CHOICES[n.w.length - 1]?.includes(a.v) ? { ...n, t: a.v, v: 0 } : n;
    case 'n.keep':
      return screen === 'grow' && n.t === 1 << n.w.length ? { ...n, w: [...n.w, n.t], t: null, v: n.w.length === 3 ? 0 : (2 << n.w.length) - 1 } : n;
    // ---- counting ----
    case 'n.plus':
      if (screen === 'ten') return n.x < 31 ? { ...n, x: n.x + 1 } : n;
      return screen === 'byte' ? { ...n, v: (n.v + 1) & 255, boom: n.v === 255 } : n;
    case 'n.minus':
      return screen === 'ten' && n.x > 0 ? { ...n, x: n.x - 1 } : n;
    case 'n.jump': {
      const to = JUMPS.find((x) => x > n.x);
      return screen === 'ten' && to ? { ...n, x: to } : n;
    }
    case 'n.all':
      return screen === 'byte' ? { ...n, v: 255, boom: false } : n;
    // ---- the scale, and building numbers ----
    case 'n.help': { // the biggest one that is still wrong
      const diff = ['scale', 'make'].includes(screen) && goalOf(n, screen) !== null ? n.v ^ goalOf(n, screen) : 0;
      return diff ? { ...n, v: n.v ^ (1 << (31 - Math.clz32(diff))) } : n;
    }
    case 'n.next':
      if (screen === 'scale') return solved(n, screen) && n.g < THINGS.length - 1 ? { ...n, g: n.g + 1, v: 0 } : n;
      if (screen === 'make') return solved(n, screen) && n.g < TASKS.length ? { ...n, g: n.g + 1, v: 0 } : n;
      return screen === 'phone' && caught(n) ? { ...n, g: n.g + 1, hit: null, no: 0 } : n;
    case 'n.own': {
      if (screen !== 'make' || n.g < TASKS.length) return n;
      const x = toNumber(a.text);
      return x === null || x > 255 ? { ...n, no: n.no + 1 } : { ...n, own: x, v: 0, no: 0 };
    }
    // ---- his colour ----
    case 'n.paint':
      return screen === 'color' && Object.hasOwn(PAINTS, a.id) ? { ...n, rgb: PAINTS[a.id] } : n;
    case 'n.dice': { // by chance, but the same on every device
      if (screen !== 'color') return n;
      let s = (n.rgb[0] << 16) | (n.rgb[1] << 8) | n.rgb[2];
      return { ...n, rgb: n.rgb.map(() => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) >>> 16) & 255) };
    }
    // ---- folding paper ----
    case 'n.fold':
      return screen === 'fold' && n.h < MOON ? { ...n, h: n.h + 1 } : n;
    case 'n.rise': // up to the next thing we know
      return screen === 'fold' && n.h < MOON ? { ...n, h: MARKS.find(([h]) => h > n.h)[0] } : n;
    case 'n.flat':
      return screen === 'fold' ? { ...n, h: 0 } : n;
    // ---- which phone is a fake? ----
    case 'n.pick':
      return screen === 'phone' && n.g < SHELF.length - 1 && !caught(n) && whole(a.i, 0, 3) ? { ...n, hit: a.i, told: !!a.told, no: a.i === fakeOf(n.g) ? n.no : n.no + 1 } : n;
    // ---- bit to terabyte ----
    case 'n.up':
      return screen === 'units' && n.u < LAST_UNIT ? { ...n, u: n.u + 1 } : n;
    case 'n.down':
      return screen === 'units' && n.u > 0 ? { ...n, u: n.u - 1 } : n;
    // ---- his card ----
    case 'n.id': {
      const x = toNumber(a.text);
      if (screen !== 'badge') return n;
      return x === null || x > 255 ? { ...n, no: n.no + 1 } : { ...n, id: x, no: 0 };
    }
    case 'n.new':
      return screen === 'badge' ? { ...n, id: null, no: 0 } : n;
    default:
      return n;
  }
}

/** His colour, bright enough to be light. */
export function glow(rgb) {
  const top = Math.max(...rgb);
  return top ? rgb.map((x) => Math.round((x * 255) / top)) : [255, 190, 90];
}

export const NUM_GUEST = ['n.flip', 'n.ask', 'n.try', 'n.keep', 'n.plus', 'n.minus', 'n.all', 'n.help', 'n.next', 'n.own', 'n.paint', 'n.dice', 'n.fold', 'n.rise', 'n.flat', 'n.pick', 'n.up', 'n.down', 'n.id', 'n.new'];
