// The whole lesson is one small plain object. Every click, on any device,
// becomes an action; `reduce` turns it into the next state. Every window
// (big monitor, teacher preview, Yasin's phone) only draws this state, so all
// of them always show the same thing.

import { PC_SCREENS, PC_GUEST, initialPc, enterPc, reducePc } from './pc/state.js';
import { BITS_SCREENS, BITS_GUEST, initialBits, enterBits, reduceBits } from './bits/state.js';
import { NUM_SCREENS, NUM_GUEST, initialNum, enterNum, reduceNum } from './num/state.js';
import { LEARN_LESSONS, LEARN_SCREENS, LEARN_GUEST, startLearn, goLearn, reduceLearn } from './learn/index.js';
import { AI_SCREENS, AI_GUEST, initialAi, enterAi, reduceAi } from './ai/state.js';
import { TALK_SCREENS, TALK_GUEST, initialTalk, enterTalk, keepTalk, reduceTalk } from './talk/state.js';
import { PAINT_SCREENS, PAINT_GUEST, initialPaint, enterPaint, keepPaint, reducePaint } from './paint/state.js';
import { DUEL_SCREENS, DUEL_GUEST, initialDuel, enterDuel, reduceDuel, judged } from './duel/state.js';
import { LANG_GUEST, LANG_LESSONS, LANG_SCREENS, enterLang, initialLang, isLang, reduceLang } from './lang/index.js';
import { WAY_SCREENS, WAY_GUEST, initialWay, initialGot, forgetLesson, landOf, reduceWay, watch } from './way/state.js';
import { TIME_SCREENS, TIME_GUEST, initialTime, enter, reduceTime } from './time/state.js';

export const LESSONS = ['way', 'time', 'box', 'bits', 'num', 'see', 'ai', 'ways', 'fair', 'talk', 'paint', 'agent', 'safe', 'over', 'net', 'eye', 'words', 'heat', 'bug', 'zoo', 'duel']; // in the order of the way, see way/story.js; over … zoo are extras
const HANDS_ON = ['way', 'time', 'box', 'bits', 'num', 'ai', 'talk', 'paint', ...LEARN_LESSONS, ...LANG_LESSONS]; // lessons in which he makes something with his own hands
export const initial = () => ({
  lesson: 'box', // 'box' = build a computer and a game for it, 'time' = the time machine, 'bits' = zero and one, 'num' = the numbers of the computer, 'ai' = his own AI, 'talk' = the robot that talks, 'paint' = the strange newspaper, 'duel' = the duel with school questions
  t: initialTime(), // everything of the time machine
  b: initialBits(), // everything of zero and one
  n: initialNum(), // everything of the numbers of the computer
  learn: {}, // the screen that is open in one of the short lessons of learn/
  a: initialAi(), // everything of his own AI; a.name is the robot's name in every lesson
  w: initialTalk(), // everything of the robot that talks
  p: initialPaint(), // everything of the strange newspaper
  d: initialDuel(), // everything of the duel
  m: initialWay(), // the map, the big quiz and the two pages at the end
  g: initialGot(), // stars of all lessons, see way/state.js
  l: {}, // everything of the short lesson of src/lang/ that is on
  s: 0, // screen index
  c: initialPc(), // everything of the computer he builds
  notice: '', // a line for everybody, for when the voice is gone
  score: [0, 0], // points from the judge: Yasin, his brother
  hold: false, // is the curtain down? Then Yasin's phone and the big monitor show nothing of the lesson
  turn: false, // may Yasin's phone press things?
});

const clean = (value) => String(value ?? '').replace(/[\u0000-\u001f]/g, '');

export const screensOf = (state) => ({ way: WAY_SCREENS, time: TIME_SCREENS, bits: BITS_SCREENS, num: NUM_SCREENS, ...LEARN_SCREENS, ...LANG_SCREENS, ai: AI_SCREENS, talk: TALK_SCREENS, paint: PAINT_SCREENS, duel: DUEL_SCREENS })[state.lesson] ?? PC_SCREENS;

function goTime(state, index) {
  const s = Math.max(0, Math.min(TIME_SCREENS.length - 1, index | 0));
  return s === state.s ? state : { ...state, s, t: enter(state.t, TIME_SCREENS[s]) };
}

function goBits(state, index) {
  const s = Math.max(0, Math.min(BITS_SCREENS.length - 1, index | 0));
  return s === state.s ? state : { ...state, s, b: enterBits(state.b, BITS_SCREENS[s]) };
}

function goNum(state, index) {
  const s = Math.max(0, Math.min(NUM_SCREENS.length - 1, index | 0));
  return s === state.s ? state : { ...state, s, n: enterNum(state.n, NUM_SCREENS[s]) };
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

function goLang(state, index) {
  const s = Math.max(0, Math.min(LANG_SCREENS[state.lesson].length - 1, index | 0));
  return s === state.s ? state : { ...state, s, l: enterLang(state.l, state.lesson) };
}

function goTo(state, index) {
  if (state.lesson === 'way') {
    const s = Math.max(0, Math.min(WAY_SCREENS.length - 1, index | 0));
    return s === state.s ? state : { ...state, s, m: { ...state.m, big: '', re: state.m.re && { ...state.m.re, end: true } } };
  }
  if (isLang(state.lesson)) return goLang(state, index);
  if (state.lesson === 'duel') return goDuel(state, index);
  if (state.lesson === 'paint') return goPaint(state, index);
  if (state.lesson === 'talk') return goTalk(state, index);
  if (state.lesson === 'ai') return goAi(state, index);
  if (state.lesson === 'bits') return goBits(state, index);
  if (state.lesson === 'num') return goNum(state, index);
  if (LEARN_LESSONS.includes(state.lesson)) return goLearn(state, index);
  if (state.lesson === 'time') return goTime(state, index);
  const s = Math.max(0, Math.min(PC_SCREENS.length - 1, index | 0));
  return s === state.s ? state : { ...state, s, c: enterPc(state.c, PC_SCREENS[s]) };
}

/** One step of the lesson, and then a look at the stars. They outlive every lesson. */
export function reduce(state, action) {
  if (String(action?.type).startsWith('m.')) {
    const { m, g } = reduceWay(state, screensOf(state)[state.s], action, LESSONS);
    return m === state.m && g === state.g ? state : { ...state, m, g };
  }
  const next = step(state, action);
  if (next === state) return state;
  const m = next.m === state.m || action.type === 'go' || next.lesson === state.lesson ? next.m : next.lesson === 'way' ? { ...state.m, land: landOf(LESSONS, state.lesson), big: '', re: state.m.re && { ...state.m.re, end: true } } : state.m;
  const now = next.g === state.g && m === next.m ? next : { ...next, m, g: action.type === 'reset' && action.one ? forgetLesson(state.g, state.lesson) : state.g };
  const g = watch(now, screensOf(now).length);
  return g === now.g ? now : { ...now, g };
}

function step(state, action) {
  if (action?.type === 'lesson') {
    if (!LESSONS.includes(action.id) || action.id === state.lesson) return state;
    const { t, score, a } = state;
    // where he makes things himself Yasin's phone may press from the start; after his own AI
    // it stays that way, because he goes on writing and drawing in the next lessons
    const turn = [...HANDS_ON, 'duel'].includes(action.id) || (state.turn && (['ai', 'talk'].includes(state.lesson) || !HANDS_ON.includes(state.lesson)));
    return { ...initial(), turn, score, hold: state.hold, lesson: action.id, learn: startLearn(action.id), l: initialLang(action.id), t: { ...t, busy: null, rec: false, wait: false, film: 0, play: null }, a: { ...initialAi(), name: a.name }, w: keepTalk(state.w), p: keepPaint(state.p) };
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
  if (state.lesson === 'num' && String(action?.type).startsWith('n.')) {
    const n = reduceNum(state.n, NUM_SCREENS[state.s], action);
    return n === state.n ? state : { ...state, n };
  }
  if (isLang(state.lesson) && String(action?.type).startsWith('l.')) {
    const l = reduceLang(state.l, state.lesson, screensOf(state)[state.s], action);
    return l === state.l ? state : { ...state, l };
  }
  if (LEARN_LESSONS.includes(state.lesson) && String(action?.type).startsWith('learn.')) return reduceLearn(state, action);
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
  if (state.lesson === 'box' && String(action?.type).startsWith('c.')) {
    const c = reducePc(state.c, PC_SCREENS[state.s], action);
    return c === state.c ? state : { ...state, c };
  }
  switch (action?.type) {
    case 'go':
      return goTo(state, action.s);
    case 'turn':
      return { ...state, turn: !state.turn };
    case 'hold':
      return { ...state, hold: !state.hold };
    case 'reset': // one = only this lesson: what he has from the others stays
      return { ...initial(), turn: state.turn || HANDS_ON.includes(state.lesson), lesson: state.lesson, learn: startLearn(state.lesson), l: initialLang(state.lesson), t: { ...initialTime(), ai: state.t.ai }, p: { ...initialPaint(), ai: state.p.ai }, ...(action.one ? kept(state) : {}) };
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
    default:
      return state;
  }
}

/** What a new start of one lesson leaves alone: points, the curtain, the map, and the work of the other lessons. */
function kept({ lesson, score, hold, m, t, a, w, p }) {
  return {
    score, hold, m,
    ...(lesson === 'time' ? {} : { t }),
    ...(lesson === 'ai' ? {} : { a: { ...initialAi(), name: a.name } }),
    ...(lesson === 'talk' ? {} : { w: keepTalk(w) }),
    ...(lesson === 'paint' ? {} : { p: keepPaint(p) }),
  };
}

/** What Yasin's phone may do when it is his turn. Pages are always turned by the teacher. */
export const GUEST_ACTIONS = new Set([...WAY_GUEST, ...PC_GUEST, ...TIME_GUEST, ...BITS_GUEST, ...NUM_GUEST, ...LEARN_GUEST, ...AI_GUEST, ...TALK_GUEST, ...PAINT_GUEST, ...LANG_GUEST, ...DUEL_GUEST]);

/** The points that count right now: the duel has its own. */
export const scoreOf = (state) => (state.lesson === 'duel' ? state.d.pts : state.score);

/** What a phone needs to know: only the lesson that is on. The relay closes on long messages. */
export const forPhones = (state) => {
  const { t, b, n, learn, l, a, w, p, d, c, m, ...rest } = state;
  const own = { way: { m }, time: { t }, bits: { b }, num: { n }, ai: { a }, talk: { w }, paint: { p }, duel: { d }, box: { c } }[state.lesson] ?? (isLang(state.lesson) ? { l } : { learn });
  return { ...rest, a: { name: a.name }, ...own };
};
