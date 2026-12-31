// "How a machine learns": its own part of the lesson state (state.a) and its
// actions (all of them start with "a."). Pure, like ../state.js.
import { MINE, AMOUNTS, SIDE, heaps, drawing, kicks } from './mind.js';

export const AI_SCREENS = ['rule', 'teach', 'alone', 'prize', 'draw'];
export const KINDS = ['گربه', 'سیب', 'ماهی'];
export const RULES = 5; // pictures that break a rule
export const MAX_KICKS = 40;
const EMPTY = () => Array(SIDE).fill(0);

export const initialAi = () => ({
  name: '', // the robot's name, chosen by Yasin
  k: 0, open: false, // rules: which picture, turned around?
  lab: [], n: -1, prank: false, // names given by the child; exam after AMOUNTS[n] examples
  w: -1, c: 3, call: [0, 0, 0, 0], // heaps: -1 pile, 0 measured, then rounds; names given afterwards
  aim: 0, mine: [], shut: true, size: 1, bot: 0, round: 0, // penalty kicks
  ink: EMPTY(), // the drawing: 28 rows of 28 bits
  end: false,
});

const FRESH = {
  rule: ['k', 'open'], teach: ['lab', 'n', 'prank'], alone: ['w', 'c', 'call'], prize: ['aim', 'mine', 'shut', 'size', 'bot', 'round'], draw: ['ink', 'end'],
};
export function enterAi(a, screen) {
  const fresh = initialAi();
  // the brain Yasin has taught goes along to the drawing screen
  return { ...a, end: false, ...Object.fromEntries(FRESH[screen].map((key) => [key, fresh[key]])) };
}

export const nameOf = (a) => a.name || 'ربات';
export const finished = (a) => heaps(a.c, a.w).done;
/** What the machine learnt from: the child's own names, if all six are there. */
export const labelsOf = (a) => (a.lab.length === MINE.length ? a.lab : MINE.map((id) => Math.floor(id / 200)));
export const isEmpty = (rows) => rows.every((r) => !r);

const whole = (x, min, max) => Number.isInteger(x) && x >= min && x <= max;

/** A house, drawn like a child would. */
const house = () => {
  const rows = EMPTY();
  const dot = (x, y) => [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => (rows[y + j] |= 1 << (SIDE - 1 - x - i)));
  const line = (x0, y0, x1, y1) => {
    for (let t = 0; t <= 30; t++) dot(Math.round(x0 + ((x1 - x0) * t) / 30), Math.round(y0 + ((y1 - y0) * t) / 30));
  };
  line(5, 12, 5, 24); line(5, 24, 21, 24); line(21, 24, 21, 12); line(5, 12, 21, 12);
  line(3, 12, 13, 2); line(13, 2, 23, 12);
  line(11, 24, 11, 17); line(11, 17, 15, 17); line(15, 17, 15, 24);
  return rows;
};
export const SAMPLES = { cat: () => drawing(100), apple: () => drawing(330), fish: () => drawing(505), house };

export function reduceAi(a, screen, act) {
  const on = (name) => screen === name;
  switch (act.type) {
    case 'a.name': {
      const name = [...String(act.text ?? '').replace(/[\u0000-\u001f<>&"]/g, '').trim()].slice(0, 8).join('');
      return name === a.name ? a : { ...a, name };
    }
    case 'a.rule':
      if (!on('rule') || a.k >= RULES) return a;
      return a.open ? { ...a, k: a.k + 1, open: false } : { ...a, open: true };
    case 'a.label':
      return on('teach') && a.lab.length < MINE.length && act.i === a.lab.length && whole(act.kind, 0, 2) ? { ...a, lab: [...a.lab, act.kind] } : a;
    case 'a.train':
      return on('teach') && a.lab.length === MINE.length && a.n < AMOUNTS.length - 1 ? { ...a, n: a.n + 1, prank: false } : a;
    case 'a.prank':
      return on('teach') && a.n === AMOUNTS.length - 1 ? { ...a, prank: !a.prank } : a;
    case 'a.round':
      return on('alone') && !(a.w > 0 && finished(a)) ? { ...a, w: a.w + 1 } : a;
    case 'a.heaps':
      return on('alone') && whole(act.c, 2, 4) && a.w >= 0 ? { ...a, c: act.c, w: 0, call: [0, 0, 0, 0] } : a;
    case 'a.call':
      return on('alone') && whole(act.k, 0, a.c - 1) && a.w > 0 && finished(a) ? { ...a, call: a.call.map((x, i) => (i === act.k ? (x + 1) % 4 : x)) } : a;
    case 'a.turn':
      return on('prize') && !a.bot && whole(act.d, -1, 1) && Math.abs(a.aim + act.d) <= 5 ? { ...a, aim: a.aim + act.d } : a;
    case 'a.kick':
      return on('prize') && !a.bot && a.mine.length < 20 ? { ...a, mine: [...a.mine, a.aim] } : a;
    case 'a.curtain':
      return on('prize') ? { ...a, shut: !a.shut } : a;
    case 'a.size':
      return on('prize') && whole(act.i, 0, 2) ? { ...a, size: act.i, bot: 0 } : a;
    case 'a.bot':
      if (!on('prize') || a.bot >= MAX_KICKS) return a;
      {
        const hit = kicks(a.size, MAX_KICKS, a.round).findIndex((x) => x.prize === 100) + 1 || MAX_KICKS; // it stops at the star
        return a.bot < hit ? { ...a, bot: Math.min(hit, a.bot + (act.many ? 10 : 1)) } : a;
      }
    case 'a.again':
      return on('prize') ? { ...a, aim: 0, mine: [], shut: true, bot: 0, round: a.round + 1 } : a;
    case 'a.ink': {
      if (!on('draw') || !Array.isArray(act.d) || act.d.length > 800) return a;
      const ink = [...a.ink];
      for (const i of act.d) if (whole(i, 0, SIDE * SIDE - 1)) ink[Math.floor(i / SIDE)] |= 1 << (SIDE - 1 - (i % SIDE));
      return ink.every((r, y) => r === a.ink[y]) ? a : { ...a, ink };
    }
    case 'a.clean':
      return on('draw') && !isEmpty(a.ink) ? { ...a, ink: EMPTY() } : a;
    case 'a.sample':
      return on('draw') && Object.hasOwn(SAMPLES, act.id) ? { ...a, ink: [...SAMPLES[act.id]()] } : a;
    case 'a.end':
      return on('draw') ? { ...a, end: !a.end } : a;
    default:
      return a;
  }
}

export const AI_GUEST = ['a.rule', 'a.label', 'a.train', 'a.prank', 'a.round', 'a.heaps', 'a.call', 'a.turn', 'a.kick', 'a.size', 'a.bot', 'a.ink', 'a.clean', 'a.sample'];
