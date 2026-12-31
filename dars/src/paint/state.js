// "How an AI paints and films": its own part of the lesson state (state.p) and
// its actions (all of them start with "p."). Pure, like ../state.js.
export const PAINT_SCREENS = ['snow', 'clean', 'paint', 'film', 'safe'];
export const RIDDLES = [5, 6, 7]; // numbers of the drawings in weights.js: ice cream, fish, bicycle
export const RIDDLE_SNOW = [880, 700, 520, 0]; // less and less snow
export const SAMPLES = [0, 2, 4]; // cat, flower, snowman
export const AMOUNTS = [300, 600, 750, 990]; // little, half, much, only snow
export const LOOKS = [1, 4, 16]; // how often the painter looks
export const SPEEDS = [1, 4, 12, 24]; // pictures per second
export const FILM_COUNT = 3;
export const SPOTS = 4; // mistakes in the picture
export const RIGHT = [1, 0, 0, 1, 0]; // the good answer of the five situations in panel.js
const WORD_COUNT = 8;
const SIDE = 28;

export const initialPaint = () => ({
  k: 0, lv: 0, // riddle, how often it was wiped
  d: 0, n: 0, // which drawing, how much snow
  say: [], looks: 2, seed: 0, on: false, hasty: false, ink: [], // words, LOOKS, which snow, painting or empty sheet, was one look tried?, his own sketch (28 rows)
  f: 0, sp: 0, same: false, // film, speed, all pictures from the same snow?
  found: [], q: -1, v: null, hits: 0, end: false,
});

const FRESH = { snow: ['k', 'lv'], clean: ['d', 'n'], paint: ['hasty', 'say', 'looks', 'on', 'ink', 'seed'], film: ['f', 'sp', 'same'], safe: ['found', 'q', 'v', 'hits', 'end'] };
export function enterPaint(p, screen) {
  const fresh = initialPaint();
  return { ...p, end: false, ...Object.fromEntries(FRESH[screen].map((key) => [key, fresh[key]])) };
}

const whole = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
export const sketched = (p) => p.ink.some((r) => r);

export function reducePaint(p, screen, act) {
  const on = (name) => screen === name;
  switch (act.type) {
    case 'p.wipe':
      if (!on('snow')) return p;
      if (p.lv < RIDDLE_SNOW.length - 1) return { ...p, lv: p.lv + 1 };
      return p.k < RIDDLES.length - 1 ? { ...p, k: p.k + 1, lv: 0 } : p;
    case 'p.draw':
      return on('clean') && whole(act.i, SAMPLES.length - 1) && act.i !== p.d ? { ...p, d: act.i } : p;
    case 'p.snow':
      return on('clean') && whole(act.i, AMOUNTS.length - 1) && act.i !== p.n ? { ...p, n: act.i } : p;
    case 'p.say': {
      if (!on('paint') || !whole(act.i, WORD_COUNT - 1)) return p;
      const say = p.say.includes(act.i) ? p.say.filter((x) => x !== act.i) : [...p.say, act.i].slice(-2);
      return { ...p, say, on: false };
    }
    case 'p.go':
      return on('paint') && p.say.length ? { ...p, on: true, seed: p.seed + 1 } : p;
    case 'p.looks': // the same snow again, so that only this changes
      return on('paint') && whole(act.i, LOOKS.length - 1) && act.i !== p.looks ? { ...p, looks: act.i, hasty: p.hasty || act.i === 0 } : p;
    case 'p.ink': {
      if (!on('paint') || p.on || !Array.isArray(act.d)) return p;
      const ink = p.ink.length ? [...p.ink] : Array(SIDE).fill(0);
      for (const i of act.d) if (whole(i, SIDE * SIDE - 1)) ink[Math.floor(i / SIDE)] |= 1 << (SIDE - 1 - (i % SIDE));
      return ink.every((r, y) => r === (p.ink[y] ?? 0)) ? p : { ...p, ink };
    }
    case 'p.wash':
      return on('paint') && (p.on || sketched(p)) ? { ...p, on: false, ink: [] } : p;
    case 'p.film':
      return on('film') && whole(act.i, FILM_COUNT - 1) && act.i !== p.f ? { ...p, f: act.i } : p;
    case 'p.speed':
      return on('film') && whole(act.i, SPEEDS.length - 1) && act.i !== p.sp ? { ...p, sp: act.i } : p;
    case 'p.same':
      return on('film') && typeof act.v === 'boolean' && act.v !== p.same ? { ...p, same: act.v } : p;
    case 'p.spot':
      return on('safe') && p.q < 0 && whole(act.i, SPOTS - 1) && !p.found.includes(act.i) ? { ...p, found: [...p.found, act.i] } : p;
    case 'p.quiz':
      if (!on('safe') || p.end || (p.q >= 0 && p.v === null)) return p;
      return p.q >= RIGHT.length - 1 ? { ...p, end: true } : { ...p, q: p.q + 1, v: null, hits: p.q < 0 ? 0 : p.hits };
    case 'p.vote':
      return on('safe') && p.q >= 0 && p.v === null && whole(act.v, 1) ? { ...p, v: act.v, hits: p.hits + (act.v === RIGHT[p.q]) } : p;
    default:
      return p;
  }
}

export const PAINT_GUEST = ['p.wipe', 'p.draw', 'p.snow', 'p.say', 'p.go', 'p.looks', 'p.ink', 'p.wash', 'p.film', 'p.speed', 'p.same', 'p.spot', 'p.vote'];
