// "Build a computer, then build a game for it". Everything is in state.c.
import { HEROES, GOODS, BADS, EMPTY, isPicture, pack, unpack } from './sprites.js';
import { ALL, RULES, newGame } from './game.js';

export const PC_SCREENS = ['build', 'make', 'rules', 'power', 'gift'];
export const PARTS = ['psu', 'board', 'cpu', 'cooler', 'ram', 'gpu', 'ssd']; // in the order in which they are missed
export const LEDS = ['#ffab2e', '#25d8c4', '#ff4a3d', '#5b8cff', '#d85bff'];
export const MAX_NAME = 24;

export const initialPc = () => ({
  in: [], // parts that are in the case
  on: false, // power
  n: 0, // how often it was switched on
  no: null, // {id, n}: a part that has no place yet
  led: 0,
  pen: 3, // colour of the pen
  game: newGame(), // null = the memory is empty
  was: null, // what was lost
  disk: null, // what is on the SSD
  cuts: 0,
  fresh: false, // just read back from the SSD
  run: null, // {id, by, w}: somebody plays; by = the device that counts
  ran: -1, // the rules of the last try
  end: null, // {w, score} of the last game
  best: [0, 0], // Yasin, his brother
  name: 'بازیِ یاسین',
});

/** What is wrong with the machine when it is switched on: the first missing part, or null. */
export const missing = (c) => PARTS.find((id) => !c.in.includes(id)) ?? null;
/** A part that needs another one first. */
export const needs = (c, id) => (id === 'psu' || id === 'board' || c.in.includes('board') ? (id === 'cooler' && !c.in.includes('cpu') ? 'cpu' : null) : 'board');
export const nextRule = (r) => RULES.findIndex((_, i) => !(r & (1 << i)));
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const clean = (value, max) => [...String(value ?? '').replace(/[\u0000-\u001f]/g, '').trim()].slice(0, max).join('');

/** Whoever jumps to a later screen gets a machine that works. */
export function enterPc(c, screen) {
  const next = { ...c, run: null, no: null, fresh: false };
  if (screen === 'build') return next;
  return { ...next, in: [...PARTS], on: true, game: c.game ?? c.disk ?? c.was ?? newGame() };
}

const edit = (c, part) => (c.game && !c.run ? { ...c, game: { ...c.game, ...part }, fresh: false } : c);

export function reducePc(c, screen, a) {
  const isIn = (list) => Number.isInteger(a.i) && a.i >= 0 && a.i < list.length;
  switch (a.type) {
    case 'c.put': {
      if (screen !== 'build' || !PARTS.includes(a.id) || c.in.includes(a.id)) return c;
      if (needs(c, a.id)) return { ...c, no: { id: a.id, n: (c.no?.n ?? 0) + 1 } };
      return { ...c, in: [...c.in, a.id], on: false, no: null }; // first the power goes off
    }
    case 'c.out':
      return screen === 'build' && c.in.includes(a.id) && !(a.id === 'board' && c.in.some((x) => x !== 'psu' && x !== 'board')) && !(a.id === 'cpu' && c.in.includes('cooler'))
        ? { ...c, in: c.in.filter((x) => x !== a.id), on: false, no: null } : c;
    case 'c.power':
      return screen === 'build' ? { ...c, on: !c.on, n: c.n + !c.on, no: null } : c;
    case 'c.led':
      return isIn(LEDS) ? { ...c, led: a.i } : c;

    case 'c.hero':
      return screen === 'make' && (isIn(HEROES) || a.i === -1) ? edit(c, { h: a.i < 0 ? EMPTY : HEROES[a.i][1] }) : c;
    case 'c.pen':
      return Number.isInteger(a.v) && a.v >= 0 && a.v < 8 ? { ...c, pen: a.v } : c;
    case 'c.ink': {
      if (screen !== 'make' || !c.game || !Array.isArray(a.d) || a.d.length > 256 || !(a.v >= 0 && a.v < 8)) return c;
      const dots = unpack(c.game.h);
      for (const i of a.d) if (Number.isInteger(i) && i >= 0 && i < 256) dots[i] = a.v | 0;
      const h = pack(dots);
      return h === c.game.h ? c : edit(c, { h });
    }
    case 'c.good':
      return isIn(GOODS) ? edit(c, { g: a.i }) : c;
    case 'c.bad':
      return isIn(BADS) ? edit(c, { b: a.i }) : c;

    case 'c.rule':
      return screen === 'rules' && isIn(RULES) ? edit(c, { r: c.game.r ^ (1 << a.i) }) : c;
    case 'c.speed':
      return isIn([0, 1, 2]) ? edit(c, { sp: a.i }) : c;
    case 'c.play':
      return ['rules', 'gift'].includes(screen) && c.game && !c.run
        ? { ...c, game: screen === 'gift' && !c.game.r ? { ...c.game, r: ALL } : c.game, run: { id: (c.end?.id ?? 0) + 1, by: null, w: 0 }, ran: c.game.r } : c;
    case 'c.claim': // whoever touches the field first, plays
      return c.run && !c.run.by && typeof a.by === 'string' && a.by.length < 12 ? { ...c, run: { ...c.run, by: a.by, w: a.w ? 1 : 0 } } : c;
    case 'c.done': {
      if (!c.run || a.id !== c.run.id) return c;
      const score = Math.max(0, Math.min(999, a.score | 0));
      const best = c.best.map((x, i) => (screen === 'gift' && i === c.run.w ? Math.max(x, score) : x));
      return { ...c, run: null, best, end: { id: c.run.id, w: c.run.w, score } };
    }
    case 'c.stop':
      return c.run ? { ...c, run: null, end: { id: c.run.id, w: c.run.w, score: null } } : c;

    case 'c.save':
      return screen === 'power' && c.on && c.game ? { ...c, disk: c.game, fresh: false } : c;
    case 'c.cut':
      return screen === 'power' && c.on ? { ...c, on: false, was: c.game ?? c.was, game: null, cuts: c.cuts + 1, fresh: false } : c;
    case 'c.back':
      return screen === 'power' && !c.on ? { ...c, on: true, game: c.disk, fresh: !!c.disk } : c;
    case 'c.redo':
      return screen === 'power' && c.on && !c.game ? { ...c, game: c.was ?? newGame() } : c;

    case 'c.name':
      return clean(a.text, MAX_NAME) ? { ...c, name: clean(a.text, MAX_NAME) } : c;
    case 'c.load': { // the computer of an earlier try, from this laptop
      const x = a.c;
      return isPicture(x?.game?.h) ? { ...c, game: { ...newGame(), ...x.game }, disk: x.disk ?? null, name: clean(x.name, MAX_NAME) || c.name, led: x.led ?? 0, in: [...PARTS], run: null } : c;
    }
    default:
      return c;
  }
}

export const PC_GUEST = ['c.put', 'c.out', 'c.power', 'c.led', 'c.hero', 'c.pen', 'c.ink', 'c.good', 'c.bad', 'c.rule', 'c.speed', 'c.play', 'c.claim', 'c.done', 'c.stop', 'c.save', 'c.cut', 'c.back', 'c.redo', 'c.name'];
