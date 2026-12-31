import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, screensOf, GUEST_ACTIONS } from '../src/state.js';
import { TIME_SCREENS, COLUMN, SLOTS, EXAMPLES, PLACES } from '../src/time/state.js';
import { train, guess } from '../src/time/mind.js';
import { timeBeat, copies, TIME_NOTES } from '../src/time/script.js';
import { timePanel } from '../src/time/panel.js';
import { timeControls } from '../src/time/teach.js';
import { shotPrompts, heroPrompt } from '../src/time/words.js';

const start = () => reduce(initial(), { type: 'lesson', id: 'time' });
const play = (s, ...actions) => actions.reduce(reduce, s);
const go = (name) => ({ type: 'go', s: TIME_SCREENS.indexOf(name) });

/** Everything on screen must be readable, and every button must be allowed to do something. */
function check(s) {
  const b = timeBeat(s, { greeted: true });
  assert.ok(b.title && b.say.length, JSON.stringify(b));
  for (const text of [timePanel(s, null), timeControls(s), ...b.say, ...(b.hear ?? []).flat(), b.next?.label ?? '']) assert.ok(text && !/undefined|NaN|\[object/.test(text) || text === '', text);
  return b;
}

test('the green button leads from hello to the computer lesson, the director chooses in between', () => {
  let s = start();
  assert.equal(timeBeat(s, { greeted: false }).next.action, null);
  const seen = new Set();
  for (let i = 0; i < 60 && s.lesson === 'time'; i++) {
    const b = check(s);
    seen.add(b.title);
    const open = Object.keys(SLOTS).find((k) => s.t.pr[k] === undefined);
    const next = reduce(s, b.next?.action ?? { type: 't.pick', k: open, i: 1 });
    assert.notEqual(next, s, `nothing happens at «${b.title}»: ${b.next?.label}`);
    s = next;
  }
  assert.equal(s.lesson, 'box');
  for (const t of ['ماشین کامل شد', 'رسیدیم تخت جمشید', 'ستون تموم شد', 'بز پرید', 'صحنه آماده‌ست', 'فیلم ما پخش می‌شه', 'فیلم در پنج قدم', 'لحظه‌ی یادگیری', 'فهمید!']) assert.ok(seen.has(t), t);
});

test('jobs in the four times', () => {
  let s = play(start(), go('fly'), { type: 't.fly', to: 'pers' }, { type: 't.do', v: 'bull' });
  assert.equal(s.t.m.no, 1);
  check(s);
  s = play(s, ...COLUMN.map((v) => ({ type: 't.do', v })));
  assert.deepEqual(s.t.stamps, ['pers']);
  s = play(s, { type: 't.fly', to: 'pyr' }, ...Array(8).fill({ type: 't.do', v: 'pull' }));
  assert.equal(s.t.m.dryN, 8);
  check(s);
  s = play(s, { type: 't.do', v: 'wet' }, ...Array(9).fill({ type: 't.do', v: 'pull' }));
  assert.equal(s.t.m.wetN, 4);
  check(s);
  s = play(s, { type: 't.fly', to: 'cave' }, { type: 't.do', v: 'hand', x: 0.5, y: 5 });
  assert.equal(s.t.m.h.length, 0);
  s = play(s, ...Array(12).fill({ type: 't.do', v: 'hand', x: 0.5, y: 0.5 }));
  assert.equal(s.t.m.h.length, 8);
  check(s);
});

test('the brain really learns: right for its examples, honest about unknown words, wrong with a wrong teacher', () => {
  const brain = train(EXAMPLES);
  for (const [text, c] of EXAMPLES) assert.equal(guess(brain, text).best, c, text);
  assert.equal(guess(brain, 'پیتزا می‌خوام'), null);
  assert.equal(PLACES[guess(brain, 'بریم پیش فیل پشمالو').best], 'cave');
  const fooled = train(EXAMPLES.map(([x]) => [x, x.includes('فیل') ? 0 : 1]));
  assert.equal(guess(fooled, 'یه فیل').best, 0);
  let s = play(start(), go('mind'), { type: 't.fill' }, { type: 't.train' }, { type: 't.ask', text: 'پیتزا می‌خوام' });
  assert.equal(check(s).title, 'بلد نیست');
  s = play(s, { type: 't.teach', c: 2 });
  assert.equal(check(s).title, 'فهمید!');
});

test('prompts fit the choices, and never ask for a real or young person', () => {
  const s = play(start(), go('film'), ...Object.keys(SLOTS).map((k) => ({ type: 't.pick', k, i: 1 })), go('make'), { type: 't.way', id: 'steps' });
  const texts = copies(s);
  assert.equal(texts.length, 5);
  assert.match(texts[3][2], /Egypt 2600 BC/);
  for (const x of [heroPrompt(s.t.pr), ...shotPrompts(s.t.pr).map((y) => y[1])]) assert.ok(!/undefined|\bboy\b|\bchild\b|Yasin/i.test(x) && x.length < 1400, x);
  assert.equal(copies(reduce(s, { type: 't.way', id: 'own' })).length, 3);
});

test('the state stays small enough for the relay, the phone may not turn pages', () => {
  let s = play(start(), go('mind'), { type: 't.fill' }, { type: 't.train' });
  for (let i = 0; i < 8; i++) s = play(s, { type: 't.ask', text: `${i} یه جمله‌ی خیلی خیلی دراز برای امتحان` }, { type: 't.teach', c: i % 4 });
  assert.ok(new TextEncoder().encode(JSON.stringify({ k: 'state', v: 1, state: s })).length < 3600);
  assert.ok(!GUEST_ACTIONS.has('lesson') && !GUEST_ACTIONS.has('go') && !GUEST_ACTIONS.has('t.name'));
  assert.equal(TIME_NOTES.length, screensOf(s).length);
});
