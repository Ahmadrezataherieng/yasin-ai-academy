// The six short lessons about text, agents and safety. Each file is one lesson: its
// screens, rules (`on`), picture (`scene`), words (`panel`) and the teacher's words
// (`beat`, `notes`). This file joins them to the state of the whole course (state.l). Pure.
import words from './words.js';
import heat from './heat.js';
import bug from './bug.js';
import agent from './agent.js';
import zoo from './zoo.js';
import safe from './safe.js';

const LIST = [words, heat, bug, agent, zoo, safe];
export const LANG = Object.fromEntries(LIST.map((x) => [x.id, x]));
export const LANG_LESSONS = LIST.map((x) => x.id);
export const LANG_SCREENS = Object.fromEntries(LIST.map((x) => [x.id, x.screens]));
export const LANG_NAMES = Object.fromEntries(LIST.map((x) => [x.id, x.name]));
/** Everything a phone may press: nothing here turns pages. */
export const LANG_GUEST = [...new Set(LIST.flatMap((x) => Object.keys(x.on)))];
export const isLang = (lesson) => Object.hasOwn(LANG, lesson);

/** `no` and `ok` count wrong and right moments; the sounds listen to them. */
export const initialLang = (lesson) => (isLang(lesson) ? { no: 0, ok: 0, ...LANG[lesson].init() } : {});
export const enterLang = (l, lesson) => ({ ...initialLang(lesson), ...Object.fromEntries(LANG[lesson].keep.map((k) => [k, l[k]])) });
export const reduceLang = (l, lesson, screen, a) => (Object.hasOwn(LANG[lesson].on, a.type) ? LANG[lesson].on[a.type](l, screen, a) : l);

const ask = (state, what) => LANG[state.lesson][what](state.l, LANG[state.lesson].screens[state.s]);
export const langScene = (state) => ask(state, 'scene');
export const langPanel = (state) => ask(state, 'panel');
export const langBeat = (state) => ask(state, 'beat');
export const langNotes = (lesson) => LANG[lesson].notes;
/** Beside the small copy of the teacher window: only what he alone may see. */
export const langControls = (state) => { const { answer } = langBeat(state); return answer ? `<p class="answer"><b>جواب:</b> ${answer}</p>` : ''; };
