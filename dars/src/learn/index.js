// The short lessons on learning and seeing: their list, and the one reducer they share.
// A lesson is a list of screens; a screen has start, on (actions), panel, beat, note and draw.
import { see } from './see.js';
import { ways } from './ways.js';
import { fair } from './fair.js';
import { over } from './over.js';
import { net } from './net.js';
import { eye } from './eye.js';

export const LEARN = { see, ways, fair, over, net, eye };
export const LEARN_LESSONS = Object.keys(LEARN);
export const LEARN_SCREENS = Object.fromEntries(LEARN_LESSONS.map((id) => [id, LEARN[id].screens.map((x) => x.id)]));
export const LEARN_NAMES = Object.fromEntries(LEARN_LESSONS.map((id) => [id, LEARN[id].name]));
export const LEARN_GUEST = [...new Set(LEARN_LESSONS.flatMap((id) => LEARN[id].screens.flatMap((x) => Object.keys(x.on))))].map((x) => `learn.${x}`);
export const screenOf = (state) => LEARN[state.lesson].screens[state.s] ?? LEARN[state.lesson].screens[0];

/** What a screen starts with; `old` is what the screen before leaves behind. */
export const startLearn = (lesson, s = 0, old = {}) => LEARN[lesson]?.screens[s]?.start(old) ?? {};
export function goLearn(state, index) {
  const { screens } = LEARN[state.lesson];
  const s = Math.max(0, Math.min(screens.length - 1, index | 0));
  return s === state.s ? state : { ...state, s, learn: startLearn(state.lesson, s, state.learn) };
}
export function reduceLearn(state, action) {
  const on = screenOf(state).on;
  const name = String(action.type).slice(6);
  const learn = Object.hasOwn(on, name) ? on[name](state.learn, action) ?? state.learn : state.learn;
  return learn === state.learn ? state : { ...state, learn };
}

export const learnPanel = (state) => screenOf(state).panel(state.learn);
export function learnBeat(state) {
  const b = screenOf(state).beat(state.learn);
  const { to, ...next } = b.next ?? {};
  return { ...b, next: to ? { ...next, action: { type: 'go', s: LEARN_SCREENS[state.lesson].indexOf(to) } } : b.next };
}
export const LEARN_NOTES = Object.fromEntries(LEARN_LESSONS.map((id) => [id, LEARN[id].screens.map((x) => x.note)]));
/** Only what the teacher alone should see: the answer. */
export const learnControls = (state) => {
  const a = screenOf(state).answer?.(state.learn);
  return a ? `<p class="answer">جواب: <b>${a}</b></p>` : '';
};
/** Which sound goes with a change. */
export function learnSound(old, now) {
  const s = screenOf(now);
  const [a, b] = [old.learn, now.learn];
  if (s.good?.(b) && !s.good(a)) return 'good';
  if (s.bad?.(b) && b.hit !== a.hit) return 'bad';
  return b.g > a.g || b.k > a.k ? 'hop' : 'click';
}
