// The way: map, big quiz and the two pages at the end. `state.m` is what is on the screen now,
// `state.g` is what he has reached so far; that one survives every lesson and is kept in the teacher's browser.
import { LANDS } from './list.js';
import { QUESTIONS } from './questions.js';

export const WAY_SCREENS = ['map', 'quiz', 'papers'];
export const MAX_QUIZ = 24;
const MIN_QUIZ = 6;
const [OPENED, FINISHED, MADE] = [1, 2, 4];

export const initialWay = () => ({
  land: 0, // the land of the map that is shown
  q: null, // the quiz: l = questions, i = which one, ok = right at once, no = wrong taps, x = lamps or order so far, r = solved?, end
  give: null, // the finished pages he has got: { cert, sheet } = names of the files in media.js; null = he waits
  big: '', // the page that is shown large: 'cert' or 'sheet'
});
/** f = flags by stop, p = pages seen by lesson (bits), q = best quiz [right, of]. */
export const initialGot = () => ({ f: {}, p: {}, q: null });

/** Lands with the stops that can be opened. `lessons` = LESSONS of ../state.js. */
export const landsOf = (lessons) => LANDS.map((land) => ({ ...land, stops: land.stops.filter((x) => x.lab || lessons.includes(x.lesson ?? x.id)) })).filter((land) => land.stops.length);
const ALL = LANDS.flatMap((land) => land.stops);

const count = (x) => [1, 2, 4].filter((b) => x & b).length;
export function starsOf(id, g) {
  if (id !== 'quiz') return count(g.f[id] ?? 0);
  if (!g.q) return 0;
  const part = g.q[0] / g.q[1];
  return 1 + (part >= 0.6) + (part >= 0.85);
}
export const hasStars = (stop) => stop.id !== 'papers';
export function total(lands, g) {
  const stops = lands.flatMap((land) => land.stops).filter(hasStars);
  const stars = stops.reduce((sum, x) => sum + starsOf(x.id, g), 0);
  return { stars, of: stops.length * 3, points: stars * 10 + (g.q?.[0] ?? 0) * 5 };
}
/** Where he goes next: the first stop that is not finished. Studios are for the time between calls. */
export const nextStop = (lands, g) => lands.flatMap((land) => land.stops).find((x) => !x.lab && (x.id === 'quiz' ? !g.q : x.id === 'papers' || !(g.f[x.id] & (FINISHED | MADE)))) ?? null;
/** Stops that go on the school sheet: what he finished or made himself. */
export const learned = (lands, g) => lands.map((land) => ({ ...land, stops: land.stops.filter((x) => x.learn && (g.f[x.id] & (FINISHED | MADE))) })).filter((land) => land.stops.length);

const flag = (g, id, bits) => ((g.f[id] ?? 0) | bits) === (g.f[id] ?? 0) ? g : { ...g, f: { ...g.f, [id]: (g.f[id] ?? 0) | bits } };

/** Looks at the lesson after every action: pages seen, last page reached, something made. */
export function watch(state, pages) {
  const stop = ALL.find((x) => x.id === state.lesson);
  if (!stop) return state.g;
  const { id, did } = stop;
  const seen = (state.g.p[id] ?? 0) | (1 << state.s);
  let g = seen === state.g.p[id] ? state.g : { ...state.g, p: { ...state.g.p, [id]: seen } };
  const whole = seen === 2 ** pages - 1;
  return flag(g, id, OPENED | (state.s === pages - 1 && pages > 1 ? FINISHED : 0) | ((did ? did(state) : whole) ? MADE : 0));
}

/** What was kept in a browser and what is there now: nothing gets lost. */
function joined(g, old) {
  const f = { ...g.f };
  const p = { ...g.p };
  for (const { id } of ALL) {
    if (Number.isInteger(old?.f?.[id])) f[id] = (f[id] ?? 0) | (old.f[id] & 7);
    if (Number.isInteger(old?.p?.[id])) p[id] = (p[id] ?? 0) | old.p[id];
  }
  const q = Array.isArray(old?.q) && old.q.length === 2 && old.q.every(Number.isInteger) && old.q[1] > 0 && old.q[0] <= old.q[1] ? old.q : null;
  return { f, p, q: better(g.q, q) };
}
const better = (a, b) => (!a ? b : !b ? a : b[0] / b[1] > a[0] / a[1] || (b[0] / b[1] === a[0] / a[1] && b[1] > a[1]) ? b : a);

/** Questions about the lessons he knows; with too few of them, about everything. */
export function questionsFor(lands, g) {
  const ids = lands.flatMap((land) => land.stops.map((x) => x.id));
  const open = QUESTIONS.map((x, i) => i).filter((i) => ids.includes(QUESTIONS[i].of));
  const known = open.filter((i) => g.f[QUESTIONS[i].of]);
  const list = known.length >= MIN_QUIZ ? known : open;
  if (list.length <= MAX_QUIZ) return list;
  // too many: first one of each lesson, then the second ones, and back in the order of the way
  const turn = new Map();
  return list.map((i) => [i, turn.set(QUESTIONS[i].of, (turn.get(QUESTIONS[i].of) ?? 0) + 1).get(QUESTIONS[i].of)]).sort((a, b) => a[1] - b[1] || a[0] - b[0]).slice(0, MAX_QUIZ).map((x) => x[0]).sort((a, b) => a - b);
}
export const questionOf = (q) => QUESTIONS[q.l[q.i]];
const task = (q, i) => ({ ...q, i, no: [], x: questionKind(q.l[i]) === 'order' ? [] : 0, r: false });
const questionKind = (i) => QUESTIONS[i].kind ?? 'pick';

const right = (q) => ({ ...q, r: true, ok: q.ok + (q.no.length ? 0 : 1) });
const wrong = (q, i) => (q.no.includes(i) ? q : { ...q, no: [...q.no, i] });

/** Everything that starts with `m.`. Returns { m, g }. */
export function reduceWay({ m, g }, screen, action, lessons) {
  const same = { m, g };
  const lands = landsOf(lessons);
  const at = action.i;
  const { q } = m;
  const set = (next) => (next === q ? same : { m: { ...m, q: next }, g });
  switch (action.type) {
    case 'm.land':
      return screen === 'map' && Number.isInteger(at) && at >= 0 && at < lands.length && at !== m.land ? { m: { ...m, land: at }, g } : same;
    case 'm.big':
      return screen === 'papers' ? { m: { ...m, big: ['cert', 'sheet'].includes(action.id) && m.big !== action.id ? action.id : '' }, g } : same;
    case 'm.give': { // only the teacher window, see desk.js; without files it takes the pages back
      const ok = ['cert', 'sheet'].every((x) => typeof action[x] === 'string' && /^[0-9a-z]{6,16}$/.test(action[x]));
      return ok || action.off ? { m: { ...m, big: '', give: ok ? { cert: action.cert, sheet: action.sheet } : null }, g } : same;
    }
    case 'm.load': // from the browser of the teacher
      return { m, g: joined(g, action.g) };
    case 'm.star': { // from a studio, on the laptop or on his phone: n = how many stars
      const stop = ALL.find((x) => x.lab === `lab=${action.id}`);
      const next = stop && [1, 2, 3].includes(action.n) ? flag(g, stop.id, 2 ** action.n - 1) : g;
      return next === g ? same : { m, g: next };
    }
    case 'm.clear':
      return { m: initialWay(), g: initialGot() };
  }
  if (screen !== 'quiz') return same;
  if (action.type === 'm.start') {
    const l = questionsFor(lands, g);
    return l.length ? set(task({ l, ok: 0, end: false }, 0)) : same;
  }
  if (!q || q.end) return same;
  const now = questionOf(q);
  const kind = now.kind ?? 'pick';
  if (action.type === 'm.next' && q.r) {
    if (q.i < q.l.length - 1) return set(task(q, q.i + 1));
    return { m: { ...m, q: { ...q, end: true } }, g: { ...g, q: better(g.q, [q.ok, q.l.length]) } };
  }
  if (q.r) return same;
  if (action.type === 'm.tap' && Number.isInteger(at) && at >= 0) {
    if (kind === 'pick' && at < now.a.length) return set(at === now.ok ? right(q) : wrong(q, at));
    if (kind === 'lamps' && at < now.n) return set({ ...q, x: q.x ^ (1 << at) });
    if (kind === 'order' && at < now.a.length && !q.x.includes(at)) {
      if (now.seq[q.x.length] !== at) return set(wrong(q, at));
      const x = [...q.x, at];
      return set(x.length === now.seq.length ? right({ ...q, x }) : { ...q, x, no: q.no.length ? q.no : [] });
    }
  }
  if (action.type === 'm.check' && kind === 'lamps') return set(q.x === now.v ? right(q) : wrong(q, q.x));
  return same;
}
/** What his phone may do. */
export const WAY_GUEST = ['m.star', 'm.land', 'm.big', 'm.start', 'm.tap', 'm.check', 'm.next'];
/** The land a lesson belongs to. */
export const landOf = (lessons, id) => Math.max(0, landsOf(lessons).findIndex((land) => land.stops.some((x) => x.id === id)));
