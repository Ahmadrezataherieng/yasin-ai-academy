// The whole lesson is one small plain object. Every click, on any device,
// becomes an action; `reduce` turns it into the next state. Every window
// (big monitor, teacher preview, Yasin's phone) only draws this state, so all
// of them always show the same thing.

import { STOPS } from './stops.js';
import { BITS_SCREENS, BITS_GUEST, initialBits, enterBits, reduceBits } from './bits/state.js';
import { AI_SCREENS, AI_GUEST, initialAi, enterAi, reduceAi } from './ai/state.js';
import { TALK_SCREENS, TALK_GUEST, initialTalk, enterTalk, reduceTalk } from './talk/state.js';
import { PAINT_SCREENS, PAINT_GUEST, initialPaint, enterPaint, reducePaint } from './paint/state.js';
import { DUEL_SCREENS, DUEL_GUEST, initialDuel, enterDuel, reduceDuel, judged } from './duel/state.js';
import { TIME_SCREENS, TIME_GUEST, initialTime, enter, reduceTime } from './time/state.js';

export const SCREENS = ['box', 'parts', 'trip', 'power', 'race'];
export const LESSONS = ['time', 'box', 'bits', 'ai', 'talk', 'paint', 'duel']; // in the order of the call
export const PART_IDS = ['cpu', 'ram', 'ssd', 'gpu', 'board', 'psu', 'cooler'];
export const RIDDLE_ORDER = ['ram', 'gpu', 'cooler', 'ssd', 'psu', 'board', 'cpu'];
export const MAX_TEXT = 8;
export const RACE_SECONDS = 20;

export const initial = () => ({
  lesson: 'box', // 'box' = inside the computer, 'time' = the time machine, 'bits' = zero and one, 'ai' = how a machine learns, 'talk' = how an AI talks, 'paint' = how an AI paints and films, 'duel' = the duel with school questions
  t: initialTime(), // everything of the time machine
  b: initialBits(), // everything of zero and one
  a: initialAi(), // everything of how a machine learns; a.name is the robot's name in every lesson
  w: initialTalk(), // everything of how an AI talks
  p: initialPaint(), // everything of how an AI paints and films
  d: initialDuel(), // everything of the duel
  s: 0, // screen index
  open: false, // side glass off?
  riddle: null, // part id that is being asked for
  sel: null, // part held in front of the camera
  known: [], // parts with a name by now
  miss: null, // last wrong answer: {id, n}
  text: '', // letters in the RAM (and on the monitor)
  disk: null, // text saved on the SSD
  trip: null, // {id, ch, slow, stop, done}; a slow trip waits at every stop
  power: true,
  cuts: 0,
  fresh: false, // just switched on again?
  race: null, // {id, seed, rate, i, ok, no, end}
  notice: '', // a line for everybody, for when the voice is gone
  score: [0, 0], // points from the judge: Yasin, his brother
  turn: false, // may Yasin's phone press things?
});

const clean = (value) => String(value ?? '').replace(/[\u0000-\u001f]/g, '');

export const screensOf = (state) => ({ time: TIME_SCREENS, bits: BITS_SCREENS, ai: AI_SCREENS, talk: TALK_SCREENS, paint: PAINT_SCREENS, duel: DUEL_SCREENS })[state.lesson] ?? SCREENS;

function goTime(state, index) {
  const s = Math.max(0, Math.min(TIME_SCREENS.length - 1, index | 0));
  return s === state.s ? state : { ...state, s, t: enter(state.t, TIME_SCREENS[s]) };
}

function goBits(state, index) {
  const s = Math.max(0, Math.min(BITS_SCREENS.length - 1, index | 0));
  return s === state.s ? state : { ...state, s, b: enterBits(state.b, BITS_SCREENS[s]) };
}

function goAi(state, index) {
  const s = Math.max(0, Math.min(AI_SCREENS.length - 1, index | 0));
  return s === state.s ? state : { ...state, s, a: enterAi(state.a, AI_SCREENS[s]) };
}

function goTalk(state, index) {
  const s = Math.max(0, Math.min(TALK_SCREENS.length - 1, index | 0));
  return s === state.s ? state : { ...state, s, w: enterTalk(state.w, TALK_SCREENS[s]) };
}

function goPaint(state, index) {
  const s = Math.max(0, Math.min(PAINT_SCREENS.length - 1, index | 0));
  return s === state.s ? state : { ...state, s, p: enterPaint(state.p, PAINT_SCREENS[s]) };
}

function goDuel(state, index) {
  const s = Math.max(0, Math.min(DUEL_SCREENS.length - 1, index | 0));
  return s === state.s ? state : { ...state, s, d: enterDuel(state.d) };
}

function goTo(state, index) {
  if (state.lesson === 'duel') return goDuel(state, index);
  if (state.lesson === 'paint') return goPaint(state, index);
  if (state.lesson === 'talk') return goTalk(state, index);
  if (state.lesson === 'ai') return goAi(state, index);
  if (state.lesson === 'bits') return goBits(state, index);
  if (state.lesson === 'time') return goTime(state, index);
  const s = Math.max(0, Math.min(SCREENS.length - 1, index | 0));
  if (s === state.s) return state;
  const next = { ...state, s, sel: null, miss: null, riddle: null, trip: null, race: null, power: true, notice: '' };
  if (s > 0) next.open = true;
  if (SCREENS[s] === 'parts') next.riddle = nextRiddle(next.known);
  if (SCREENS[s] === 'power' && !next.text) next.text = 'یاسین';
  return next;
}

export const nextRiddle = (known) => RIDDLE_ORDER.find((id) => !known.includes(id)) ?? null;

function pick(state, id) {
  if (!PART_IDS.includes(id)) return state;
  if (state.riddle && id !== state.riddle) {
    return { ...state, miss: { id, n: (state.miss?.n ?? 0) + 1 } };
  }
  const known = state.known.includes(id) ? state.known : [...state.known, id];
  return { ...state, sel: id, known, riddle: null, miss: null };
}

export function reduce(state, action) {
  if (action?.type === 'lesson') {
    if (!LESSONS.includes(action.id) || action.id === state.lesson) return state;
    const { t, score, a } = state;
    // in the film and in the duel Yasin's phone may press things from the start
    const turn = action.id === 'duel' || action.id === 'time' || (state.turn && state.lesson !== 'time');
    return { ...initial(), turn, score, lesson: action.id, t: { ...t, busy: null, rec: false, wait: false, film: 0, play: null }, a: { ...initialAi(), name: a.name } };
  }
  if (state.lesson === 'time' && String(action?.type).startsWith('t.')) {
    const { to, ...t } = reduceTime(state.t, TIME_SCREENS[state.s], action);
    if (to) return { ...state, t: { ...t }, s: TIME_SCREENS.indexOf(to) };
    return Object.keys(t).every((k) => t[k] === state.t[k]) ? state : { ...state, t };
  }
  if (state.lesson === 'bits' && String(action?.type).startsWith('b.')) {
    const b = reduceBits(state.b, BITS_SCREENS[state.s], action);
    return b === state.b ? state : { ...state, b };
  }
  if (state.lesson === 'ai' && String(action?.type).startsWith('a.')) {
    const a = reduceAi(state.a, AI_SCREENS[state.s], action);
    return a === state.a ? state : { ...state, a };
  }
  if ((state.lesson === 'talk' || state.lesson === 'paint') && action?.type === 'a.name') return { ...state, a: reduceAi(state.a, '', action) };
  if (state.lesson === 'talk' && String(action?.type).startsWith('w.')) {
    const w = reduceTalk(state.w, TALK_SCREENS[state.s], action);
    return w === state.w ? state : { ...state, w };
  }
  if (state.lesson === 'paint' && String(action?.type).startsWith('p.')) {
    const p = reducePaint(state.p, PAINT_SCREENS[state.s], action);
    return p === state.p ? state : { ...state, p };
  }
  if (state.lesson === 'duel' && String(action?.type).startsWith('d.')) {
    const d = reduceDuel(state.d, state.s, action);
    if (action.type === 'd.again') return { ...state, s: 0, d };
    return d === state.d ? state : { ...state, d };
  }
  const screen = state.lesson === 'box' ? SCREENS[state.s] : '';
  switch (action?.type) {
    case 'go':
      return goTo(state, action.s);
    case 'open':
      return screen === 'box' ? { ...state, open: !state.open } : state;
    case 'turn':
      return { ...state, turn: !state.turn };
    case 'reset':
      return { ...initial(), turn: state.turn || state.lesson === 'time', lesson: state.lesson, t: { ...initialTime(), ai: state.t.ai } };
    case 'pick':
      return screen === 'parts' && !state.sel ? pick(state, action.id) : state;
    case 'tell':
      return screen === 'parts' && state.riddle ? pick(state, state.riddle) : state;
    case 'back':
      return screen === 'parts' ? { ...state, sel: null, riddle: nextRiddle(state.known) } : state;
    case 'key': {
      const ch = [...clean(action.ch)][0];
      if (!ch || !state.power || (screen !== 'trip' && screen !== 'power')) return state;
      if ([...state.text].length >= MAX_TEXT) return state;
      if (state.trip?.slow && !state.trip.done) return state; // first arrive
      const trip = screen === 'trip' ? { id: (state.trip?.id ?? 0) + 1, ch, slow: !!action.slow, stop: 0, done: false } : null;
      return { ...state, text: state.text + ch, trip };
    }
    case 'hop': {
      const { trip } = state;
      if (!trip?.slow || trip.done) return state;
      const last = trip.stop >= STOPS.length - 1;
      return { ...state, trip: last ? { ...trip, done: true } : { ...trip, stop: trip.stop + 1 } };
    }
    case 'score': {
      if (![0, 1].includes(action.i) || ![1, -1].includes(action.d)) return state;
      if (state.lesson === 'duel') return { ...state, d: judged(state.d, action.i, action.d) };
      const score = [...state.score];
      score[action.i] = Math.min(99, Math.max(0, score[action.i] + action.d));
      return { ...state, score };
    }
    case 'notice': {
      const notice = clean(action.text).slice(0, 90);
      return { ...state, notice: notice === state.notice ? '' : notice };
    }
    case 'erase':
      if (!state.power || (screen !== 'trip' && screen !== 'power')) return state;
      return { ...state, text: action.all ? '' : [...state.text].slice(0, -1).join(''), trip: null };
    case 'write':
      return screen === 'power' && state.power ? { ...state, text: [...clean(action.text)].slice(0, MAX_TEXT).join('') } : state;
    case 'save':
      return screen === 'power' && state.power ? { ...state, disk: state.text, fresh: false } : state;
    case 'cut':
      return screen === 'power' && state.power
        ? { ...state, power: false, text: '', cuts: state.cuts + 1, fresh: false }
        : state;
    case 'on':
      return screen === 'power' && !state.power ? { ...state, power: true, fresh: true, text: state.disk ?? '' } : state;
    case 'raceStart':
      return screen === 'race'
        ? {
            ...state,
            race: { id: (state.race?.id ?? 0) + 1, seed: action.seed >>> 0, rate: Math.max(1, +action.rate || 1), i: 0, ok: 0, no: 0, end: false },
          }
        : state;
    case 'answer': {
      const race = state.race;
      if (!race || race.end || action.i !== race.i) return state;
      const right = question(race.seed, race.i).choices[action.c] === question(race.seed, race.i).sum;
      return { ...state, race: { ...race, i: race.i + 1, ok: race.ok + right, no: race.no + !right } };
    }
    case 'raceEnd':
      return state.race && !state.race.end && action.id === state.race.id
        ? { ...state, race: { ...state.race, end: true } }
        : state;
    case 'twist':
      return state.race?.end ? { ...state, race: { ...state.race, twist: true } } : state;
    default:
      return state;
  }
}

/** What Yasin's phone may do when it is his turn. Pages are always turned by the teacher. */
export const GUEST_ACTIONS = new Set(['open', 'pick', 'back', 'key', 'hop', 'erase', 'write', 'save', 'cut', 'on', 'raceStart', 'answer', ...TIME_GUEST, ...BITS_GUEST, ...AI_GUEST, ...TALK_GUEST, ...PAINT_GUEST, ...DUEL_GUEST]);

/** The points that count right now: the duel has its own. */
export const scoreOf = (state) => (state.lesson === 'duel' ? state.d.pts : state.score);

/** The i-th sum of a race: the same on every device, because it only depends on the seed. */
export function question(seed, i) {
  let x = (seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0;
  const rnd = (n) => {
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5; x >>>= 0;
    return x % n;
  };
  for (let k = 0; k < 4; k++) rnd(2);
  const a = 12 + rnd(37);
  const b = 11 + rnd(38);
  const sum = a + b;
  const wrong = [sum + 10, sum - (1 + rnd(3))];
  const choices = [...wrong];
  choices.splice(rnd(3), 0, sum);
  return { a, b, sum, choices };
}

/** Years one person needs for what the computer adds in one race. */
export function yearsFor(rate, ok) {
  const perSum = RACE_SECONDS / Math.max(1, ok);
  return (rate * RACE_SECONDS * perSum) / (365.25 * 24 * 3600);
}
