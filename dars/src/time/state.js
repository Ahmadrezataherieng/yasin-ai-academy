// The time machine film: its own part of the lesson state (state.t) and its
// actions (all of them start with "t."). Pure, like ../state.js. Pictures,
// voices and clips are only names here; the bytes travel beside (../media.js).
export const TIME_SCREENS = ['cast', 'shots', 'voice', 'show', 'mind'];
export const SHOTS = 5;
export const LOOKS = 3;
export const KINDS = 4;
export const RULES = 3;
export const MAX_WORDS = 84;
export const MAX_VOICE = 15; // seconds for one scene
export const READY = 'ready'; // instead of a name: the paper picture that is always there

const shot = () => ({ w: '', pic: null, clip: 0, vo: null, d: 0 });
export const initialTime = () => ({
  mach: '', hero: '', look: null, cast: null, // the machine and who rides it
  ed: null, // which of them is being changed
  i: 0, shots: Array.from({ length: SHOTS }, shot),
  ai: false, // is the painter on the internet there?
  busy: null, no: 0, fail: '', // the painter at work: {i}, i = -1 is the machine; no = number of the order
  en: '', // the last English prompt
  rec: false, play: null, // somebody records; {i, no} = all listen to one voice
  title: '', film: 0, sample: false, star: 0, // film = number of the showing
  bot: '', kind: null, rules: [], ask: '', ans: '', wait: false, // the brain: our own chatbot
});

export const text = (v, n) => [...String(v ?? '').replace(/[\u0000-\u001f<>]/g, ' ').trim()].slice(0, n).join('');
const ID = /^([0-9a-z]{6,16}|ready)$/;
const at = (i) => Number.isInteger(i) && i >= 0 && i < SHOTS;
const change = (t, i, part) => ({ ...t, shots: t.shots.map((s, k) => (k === i ? { ...s, ...part } : s)) });
const calm = { busy: null, fail: '', rec: false };

export const castReady = (t) => !!(t.mach && t.hero && t.look !== null);
export const filled = (t) => t.shots.filter((s) => s.pic).length;
export const voices = (t) => t.shots.filter((s) => s.vo).length;
/** The next scene without a picture, or -1. */
export const nextEmpty = (t) => t.shots.findIndex((s) => !s.pic);

/** Turning to a screen. */
export function enter(t, screen) {
  const i = screen === 'shots' ? Math.max(0, nextEmpty(t)) : screen === 'voice' ? Math.max(0, t.shots.findIndex((s) => !s.vo)) : t.i;
  return { ...t, ...calm, i, ed: null };
}

/** What is shown when: title, five scenes, the end. Seconds. */
export function planOf(t) {
  const own = !t.sample;
  const plan = [];
  let from = 0;
  const add = (kind, long, more) => (plan.push({ kind, from, to: from + long, ...more }), (from += long));
  add('title', 3.8);
  t.shots.forEach((s, i) => add('shot', own ? Math.max(4.8, s.clip && Math.min(s.clip, 10), s.vo ? s.d + 1.1 : 0) : 5.4, { i }));
  add('end', 5.5);
  return plan;
}
export const lengthOf = (plan) => plan.at(-1).to;

/** Returns a new t, the same t (nothing happened), or { ...t, to: screen name } to turn the page too. */
export function reduceTime(t, screen, a) {
  const { i } = t;
  switch (a.type) {
    case 't.mach':
    case 't.hero': {
      const words = text(a.text, 60);
      return screen === 'cast' && words ? { ...t, [a.type.slice(2)]: words, ed: null, cast: null, ...calm } : t;
    }
    case 't.look':
      return screen === 'cast' && a.i >= 0 && a.i < LOOKS ? { ...t, look: a.i, ed: null, cast: null, ...calm } : t;
    case 't.edit':
      return (screen === 'cast' && ['mach', 'hero', 'look'].includes(a.k)) || (screen === 'shots' && a.k === 'w') ? { ...t, ...calm, ed: t.ed === a.k ? null : a.k } : t;
    case 't.say': {
      const w = text(a.text, MAX_WORDS);
      return screen === 'shots' && w ? { ...change(t, i, { w }), ...calm, ed: null } : t;
    }
    case 't.shot':
      return (screen === 'shots' || screen === 'voice') && at(a.i) && a.i !== i ? { ...t, ...calm, i: a.i, ed: null } : t;
    case 't.paint':
      if (t.busy || !t.ai) return t;
      if (screen === 'cast' && castReady(t)) return { ...t, busy: { i: -1 }, no: t.no + 1, fail: '', en: '' };
      return screen === 'shots' && t.shots[i].w ? { ...t, busy: { i }, no: t.no + 1, fail: '', en: '' } : t;
    case 't.en':
      return t.busy ? { ...t, en: text(a.text, 460) } : t;
    case 't.pic': { // a picture or clip has arrived, from the painter or from somebody's file
      if (!ID.test(a.id)) return t;
      const k = a.i ?? (screen === 'cast' ? -1 : i);
      const done = { ...t, busy: t.busy?.i === k ? null : t.busy, fail: '' };
      if (k === -1) return { ...done, cast: a.id };
      if (!at(k)) return t;
      const clip = Math.max(0, Math.min(60, +a.clip || 0));
      return change(done, k, { pic: a.id, clip, w: t.shots[k].w || text(a.w, MAX_WORDS) });
    }
    case 't.fail':
      return t.busy ? { ...t, busy: null, fail: a.why === 'budget' ? 'budget' : 'ai' } : t;
    case 't.ai':
      return { ...t, ai: !!a.on };
    case 't.rec':
      return screen === 'voice' ? { ...t, rec: !!a.on } : t;
    case 't.voice':
      return ID.test(a.id) && at(a.i) ? { ...change(t, a.i, { vo: a.id, d: Math.round(Math.max(0.5, Math.min(MAX_VOICE + 2, +a.d || 1)) * 10) / 10 }), rec: false } : t;
    case 't.mute':
      return at(a.i) && t.shots[a.i].vo ? { ...change(t, a.i, { vo: null, d: 0 }), rec: false } : t;
    case 't.play':
      return at(a.i) && t.shots[a.i].vo ? { ...t, play: { i: a.i, no: (t.play?.no ?? 0) + 1 } } : t;
    case 't.title':
      return { ...t, title: text(a.text, 30) };
    case 't.film':
      return { ...t, ...calm, film: t.film + 1, sample: !!a.sample };
    case 't.stop':
      return t.film ? { ...t, film: t.film + 1, sample: null } : t;
    case 't.star':
      return a.n >= 1 && a.n <= 5 ? { ...t, star: a.n === t.star ? 0 : a.n | 0 } : t;
    case 't.bot':
      return { ...t, bot: text(a.text, 14), ask: '', ans: '', wait: false };
    case 't.kind':
      return a.i >= 0 && a.i < KINDS ? { ...t, kind: a.i, ask: '', ans: '', wait: false } : t;
    case 't.rule': {
      const rule = text(a.text, 56);
      return rule && t.rules.length < RULES && !t.rules.includes(rule) ? { ...t, rules: [...t.rules, rule] } : t;
    }
    case 't.unrule':
      return t.rules.length ? { ...t, rules: t.rules.slice(0, -1), ask: '', ans: '', wait: false } : t;
    case 't.ask': {
      const ask = text(a.text, 90);
      return screen === 'mind' && ask && !t.wait ? { ...t, ask, ans: '', wait: t.ai, no: t.no + 1 } : t;
    }
    case 't.answer':
      return t.wait ? { ...t, ans: text(a.text, 300), wait: false } : t;
    case 't.go':
      return TIME_SCREENS.includes(a.to) && a.to !== screen ? { ...enter(t, a.to), to: a.to } : t;
    case 't.load': // the film of an earlier day, from this browser
      return a.t && Array.isArray(a.t.shots) && a.t.shots.length === SHOTS ? { ...initialTime(), ...a.t, ...calm, ai: t.ai, film: 0, wait: false, play: null, ed: null } : t;
    default:
      return t;
  }
}

export const TIME_GUEST = ['t.mach', 't.hero', 't.look', 't.edit', 't.say', 't.shot', 't.paint', 't.pic', 't.rec', 't.voice', 't.mute', 't.play', 't.title', 't.film', 't.stop', 't.star', 't.bot', 't.kind', 't.rule', 't.unrule', 't.ask', 't.go'];
