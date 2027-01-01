// The way: map, big quiz and the two pages at the end. `state.m` is what is on the screen now,
// `state.g` is what he has reached so far; that one survives every lesson and is kept in the teacher's browser.
import { LANDS } from './list.js';
import { QUESTIONS } from './questions.js';
import { cluesOf, nextCall } from './story.js';

export const WAY_SCREENS = ['map', 'quiz', 'papers'];
export const MAX_QUIZ = 24;
const MIN_QUIZ = 6;
const [OPENED, FINISHED, MADE] = [1, 2, 4];

export const initialWay = () => ({
  land: 0, // the land of the map that is shown
  re: null, // the one question from last time, at the start of a call; the same form as `q`, `end` = it is over
  old: false, // there was a call before this one, so that question can be asked
  q: null, // the quiz: l = questions, i = which one, ok = right at once, no = wrong taps, x = lamps or order so far, r = solved?, end
  give: null, // the finished pages he has got: { cert, sheet } = names of the files in media.js; null = he waits
  big: '', // the page that is shown large: 'cert' or 'sheet'
});
/** f = flags by stop, p = pages seen by lesson (bits), q = best quiz [right, of].
 *  Only when there is one: last = the lesson he finished last, re = the question asked last, lock = stops his brother has closed. */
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
export const isLocked = (id, g) => !!g.lock?.includes(id);
export const canLock = (stop) => !!stop && !['quiz', 'papers'].includes(stop.id);
export const hasStars = (stop) => stop.id !== 'papers';
export function total(lands, g) {
  const stops = (extra) => lands.filter((land) => !land.extra === !extra).flatMap((land) => land.stops).filter(hasStars);
  const sum = (list) => list.reduce((n, x) => n + starsOf(x.id, g), 0);
  const [stars, bonus] = [sum(stops(false)), sum(stops(true))]; // extras only add, nothing is missing without them
  return { stars, of: stops(false).length * 3, bonus, points: (stars + bonus) * 10 + (g.q?.[0] ?? 0) * 5 };
}
/** Where he goes next: the first stop that is not finished. Studios are for the time between calls. */
export const nextStop = (lands, g) => lands.filter((land) => !land.extra).flatMap((land) => land.stops).find((x) => !isLocked(x.id, g) && (x.id === 'quiz' ? !g.q : x.id === 'papers' || !(g.f[x.id] & (FINISHED | MADE)))) ?? null;
/** The lesson after this one: extras are passed, and from an extra it goes back to the way. */
export function lessonAfter(lessons, id, g) {
  const way = landsOf(lessons).filter((land) => !land.extra).flatMap((land) => land.stops).filter((x) => !x.lesson);
  const at = way.findIndex((x) => x.id === id);
  const next = at < 0 ? nextStop(landsOf(lessons), g) : way.slice(at + 1).find((x) => !isLocked(x.id, g));
  return next && !next.lesson ? next.id : 'way';
}
/** The clues of the story he has found so far. */
const doneIn = (g) => (id) => (g.f[id] ?? 0) & (FINISHED | MADE);
export const foundClues = (g) => cluesOf(doneIn(g));
/** The episode he plays next. */
export const episode = (g) => nextCall(doneIn(g));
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
  const now = (state.s === pages - 1 && pages > 1 ? FINISHED : 0) | ((did ? did(state) : whole) ? MADE : 0);
  g = flag(g, id, OPENED | now);
  return now && g.last !== id && QUESTIONS.some((x) => x.of === id) ? { ...g, last: id } : g;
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
  const last = g.last ?? old?.last;
  const re = g.re ?? old?.re;
  const lock = g.lock ?? (Array.isArray(old?.lock) ? old.lock.filter((id) => canLock(ALL.find((x) => x.id === id))) : null);
  return { f, p, q: better(g.q, q), ...(ALL.some((x) => x.id === last) ? { last } : {}), ...(Number.isInteger(re) ? { re } : {}), ...(lock?.length ? { lock } : {}) };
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

/** The question from last time: the lesson he finished last, and not the question of the time before. -1 = there is none. */
export function recapOf(g) {
  const of = (id) => QUESTIONS.map((x, i) => i).filter((i) => QUESTIONS[i].of === id);
  const done = ALL.filter((x) => g.f[x.id] & (FINISHED | MADE) && of(x.id).length);
  const id = done.some((x) => x.id === g.last) ? g.last : done.at(-1)?.id;
  const list = id ? of(id) : [];
  return list.find((i) => i > (g.re ?? -1)) ?? list[0] ?? -1;
}
/** Is a question from last time on the map right now? */
export const recapOn = (state) => state.lesson === 'way' && WAY_SCREENS[state.s] === 'map' && !!state.m.re && !state.m.re.end;

/** This lesson never happened: his stars for it are gone, all others stay. */
export function forgetLesson(g, id) {
  const { last, ...rest } = g;
  const { [id]: f, ...flags } = g.f;
  const { [id]: p, ...pages } = g.p;
  return { ...rest, f: flags, p: pages, ...(last && last !== id ? { last } : {}) };
}

/** One tap or check on a question that is not solved yet. */
function answer(q, { type, i: at }) {
  const now = questionOf(q);
  const kind = now.kind ?? 'pick';
  if (type === 'm.tap' && Number.isInteger(at) && at >= 0) {
    if (kind === 'pick' && at < now.a.length) return at === now.ok ? right(q) : wrong(q, at);
    if (kind === 'lamps' && at < now.n) return { ...q, x: q.x ^ (1 << at) };
    if (kind === 'order' && at < now.a.length && !q.x.includes(at)) {
      if (now.seq[q.x.length] !== at) return wrong(q, at);
      const x = [...q.x, at];
      return x.length === now.seq.length ? right({ ...q, x }) : { ...q, x };
    }
  }
  if (type === 'm.check' && kind === 'lamps') return q.x === now.v ? right(q) : wrong(q, q.x);
  return q;
}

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
      // an empty `g` = the page was really opened anew, not only loaded again in the middle of a call
      return { m: Object.keys(g.f).length ? m : { ...m, old: recapOf(joined(g, action.g)) >= 0 }, g: joined(g, action.g) };
    case 'm.lock': { // only the teacher window: closes or opens one stop, or all stops of a land (ids, on)
      const ids = (action.ids ?? [action.id]).filter((id) => canLock(ALL.find((x) => x.id === id)));
      const on = action.on ?? !isLocked(ids[0], g);
      const lock = ALL.map((x) => x.id).filter((id) => (ids.includes(id) ? on : isLocked(id, g)));
      return { m, g: { ...g, lock } };
    }
    case 'm.star': { // from a studio, on the laptop or on his phone: n = how many stars
      const stop = ALL.find((x) => x.lab === `lab=${action.id}`);
      const next = stop && [1, 2, 3].includes(action.n) ? flag(g, stop.id, 2 ** action.n - 1) : g;
      return next === g ? same : { m, g: next };
    }
    case 'm.clear':
      return { m: initialWay(), g: { ...initialGot(), ...(g.lock ? { lock: g.lock } : {}) } }; // what is closed stays closed
  }
  if (screen === 'map') {
    const { re } = m;
    if (action.type === 'm.recap') {
      const i = recapOf(g);
      return i < 0 ? same : { m: { ...m, old: false, re: task({ l: [i], ok: 0, end: false }, 0) }, g: { ...g, re: i } };
    }
    if (action.type === 'm.skip') return { m: { ...m, old: false, re: re && { ...re, end: true } }, g };
    if (!re || re.end) return same;
    if (action.type === 'm.next') return re.r ? { m: { ...m, re: { ...re, end: true } }, g } : same;
    const next = re.r ? re : answer(re, action);
    return next === re ? same : { m: { ...m, re: next }, g };
  }
  if (screen !== 'quiz') return same;
  if (action.type === 'm.start') {
    const l = questionsFor(lands, g);
    return l.length ? set(task({ l, ok: 0, end: false }, 0)) : same;
  }
  if (!q || q.end) return same;
  if (action.type === 'm.next' && q.r) {
    if (q.i < q.l.length - 1) return set(task(q, q.i + 1));
    return { m: { ...m, q: { ...q, end: true } }, g: { ...g, q: better(g.q, [q.ok, q.l.length]) } };
  }
  if (q.r) return same;
  return set(answer(q, action));
}
/** What his phone may do. */
export const WAY_GUEST = ['m.star', 'm.land', 'm.big', 'm.start', 'm.tap', 'm.check', 'm.next'];
/** The land a lesson belongs to. */
export const landOf = (lessons, id) => Math.max(0, landsOf(lessons).findIndex((land) => land.stops.some((x) => x.id === id)));
