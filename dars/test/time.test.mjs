import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, forPhones, screensOf, GUEST_ACTIONS } from '../src/state.js';
import { TIME_SCREENS, READY, MAX_WORDS, planOf, lengthOf } from '../src/time/state.js';
import { timeBeat, copies, TIME_NOTES } from '../src/time/script.js';
import { coachOf } from '../src/panel/coach/index.js';
import { timePanel } from '../src/time/panel.js';
import { timeControls } from '../src/time/teach.js';
import { wishOf, orderOf, brainOrder, SCENE, CAST, RULE_IDEAS, ASK_IDEAS } from '../src/time/words.js';

const start = (ai = false) => reduce(reduce(initial(), { type: 'lesson', id: 'time' }), { type: 't.ai', on: ai });
const play = (s, ...actions) => actions.reduce(reduce, s);

/** Everything on screen must be readable. */
function check(s, mic) {
  const b = timeBeat(s, { greeted: true });
  assert.ok(b.title && b.say.length, JSON.stringify(b));
  for (const text of [...Object.values(coachOf(s, screensOf(s)[s.s], b)).filter((x) => x !== undefined), timePanel(s, null, mic), timeControls(s, { mic }), ...b.say, ...(b.hear ?? []).flat(), b.next?.label ?? '', ...copies(s).flat()]) assert.ok(typeof text === 'string' && !/undefined|NaN|\[object|null/.test(text), text);
  return b;
}

test('the green button alone leads from hello to a film and on to the computer lesson', () => {
  for (const ai of [false, true]) {
    let s = start(ai);
    assert.equal(timeBeat(s, { greeted: false }).next.action, null);
    assert.ok(s.turn, 'it is his film: his phone may press from the start');
    const seen = new Set();
    for (let i = 0; i < 80 && s.lesson === 'time'; i++) {
      const b = check(s);
      seen.add(b.title);
      const action = b.next?.action ?? (s.t.busy ? { type: 't.pic', i: s.t.busy.i, id: `pic00${i}` } : { type: 't.answer', text: 'بیب بیب! داریوش.' });
      const next = reduce(s, action);
      assert.notEqual(next, s, `nothing happens at «${b.title}»`);
      s = next;
    }
    assert.equal(s.lesson, 'box');
    for (const t of ['شبِ اکران', 'هر پنج صحنه آماده‌ست', 'بیب‌بیب']) assert.ok([...seen].some((x) => x.includes(t)), `${t}: ${[...seen].join()}`);
    assert.ok(s.t.shots.every((x) => x.pic && x.w), 'the film survives the change of the lesson');
  }
});

test('painting: one order at a time, a late picture goes to its own scene, a failure can be repeated', () => {
  let s = play(start(true), { type: 't.mach', text: 'انار' }, { type: 't.hero', text: 'یاسین' }, { type: 't.look', i: 1 }, { type: 't.paint' });
  assert.deepEqual(s.t.busy, { i: -1 });
  assert.equal(play(s, { type: 't.paint' }).t.no, s.t.no);
  s = play(s, { type: 't.en', text: 'A pomegranate' }, { type: 't.pic', i: -1, id: 'abc123' });
  assert.equal(s.t.cast, 'abc123');
  check(s);
  s = play(s, { type: 't.go', to: 'shots' }, { type: 't.say', text: 'شب بود' }, { type: 't.paint' }, { type: 't.fail', why: 'budget' });
  assert.match(timePanel(s, null), /۲۴/);
  check(s);
  s = play(s, { type: 't.paint' }, { type: 't.shot', i: 2 }, { type: 't.pic', i: 0, id: 'abc124', clip: 8 });
  assert.equal(s.t.shots[0].pic, 'abc124');
  assert.equal(s.t.shots[2].pic, null);
  assert.equal(play(s, { type: 't.pic', i: 0, id: '<img>' }), s);
  s = play(s, { type: 't.mach', text: 'x' });
  assert.equal(s.t.mach, 'انار', 'only on its own screen');
});

test('the film is as long as the voice needs', () => {
  let s = play(start(), { type: 't.voice', i: 1, id: 'vvv111', d: 11 }, { type: 't.film' });
  const shots = planOf(s.t).filter((p) => p.kind === 'shot');
  assert.ok(shots[1].to - shots[1].from >= 12);
  assert.ok(lengthOf(planOf(play(s, { type: 't.film', sample: true }).t)) < 40);
  for (const phase of ['ask', '3', 'on', '']) check(play(s, { type: 'go', s: 2 }), { phase, error: phase ? '' : 'خطا' });
});

test('orders: never a real photo look, never his name, Persepolis is described', () => {
  const s = play(start(true), { type: 't.mach', text: 'انار' }, { type: 't.hero', text: 'موی مشکی' }, { type: 't.look', i: 0 }, { type: 't.go', to: 'shots' }, { type: 't.shot', i: 2 }, { type: 't.say', text: 'کارگرها' });
  for (const i of [-1, 0, 1, 2, 3, 4]) {
    const order = orderOf(s.t, i, 'A boy waves.', i >= 0);
    assert.ok(order.length < 1500 && !/photoreal|Yasin|undefined/i.test(order), order);
    assert.equal(/carved double bulls/.test(order), i === 2 || i === 3);
  }
  assert.match(wishOf(s.t, 2), /کارگرها/);
  assert.ok(brainOrder(play(s, { type: 't.bot', text: 'انارک' }).t).length < 2500);
});

test('ready answers fit, the fullest state still fits through the relay, the phone may not turn pages', () => {
  for (const x of SCENE.flatMap((y) => y.ideas)) assert.ok([...x].length <= MAX_WORDS, x);
  for (const x of [...CAST.mach.ideas, ...CAST.hero.ideas]) assert.ok([...x].length <= 60, x);
  for (const x of RULE_IDEAS) assert.ok([...x].length <= 56, x);
  for (const x of ASK_IDEAS) assert.ok([...x].length <= 90, x);
  const long = '«"ماشین" زمان '.repeat(40);
  let s = play(start(true), { type: 't.mach', text: long }, { type: 't.hero', text: long }, { type: 't.look', i: 0 }, { type: 't.paint' }, { type: 't.en', text: long.repeat(3) }, { type: 't.pic', i: -1, id: 'abcdefghij' }, { type: 't.title', text: long }, { type: 'go', s: 1 });
  for (let i = 0; i < 5; i++) s = play(s, { type: 't.shot', i }, { type: 't.say', text: long }, { type: 't.pic', i, id: 'abcdefghij' }, { type: 't.voice', i, id: 'abcdefghij', d: 12.34 });
  s = play(s, { type: 'go', s: 4 }, { type: 't.bot', text: long }, { type: 't.kind', i: 2 }, ...[1, 2, 3].map((n) => ({ type: 't.rule', text: n + long })), { type: 't.ask', text: long }, { type: 't.answer', text: long });
  assert.ok(s.t.ans && s.t.rules.length === 3);
  check(s);
  const size = JSON.stringify({ k: 'state', v: 123456789, ver: 1798759761, state: forPhones({ ...s, notice: 'x'.repeat(90) }) }).length;
  assert.ok(size < 3950, String(size));
  assert.ok(!GUEST_ACTIONS.has('lesson') && !GUEST_ACTIONS.has('go') && !GUEST_ACTIONS.has('t.en') && !GUEST_ACTIONS.has('t.load'));
  assert.equal(TIME_NOTES.length, screensOf(s).length);
  assert.equal(TIME_SCREENS.length, 5);
  assert.equal(play(s, { type: 'reset' }).t.shots[0].pic, null);
  assert.equal(READY, 'ready');
});
