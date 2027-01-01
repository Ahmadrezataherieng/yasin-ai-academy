// The short lessons on learning and seeing, without a browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, forPhones, screensOf, GUEST_ACTIONS } from '../src/state.js';
import { LEARN, LEARN_LESSONS, learnBeat, learnPanel } from '../src/learn/index.js';
import { changed, nearest } from '../src/learn/see.js';
import { border, chances, groups, judge } from '../src/learn/ways.js';
import { fairNow, sure } from '../src/learn/fair.js';
import { errors } from '../src/learn/over.js';
import { lessonStep, right, stairsRight, two } from '../src/learn/net.js';
import { faceScore, FILTERS, filtered } from '../src/learn/math.js';
import { FOUND, THINGS } from '../src/learn/eye.js';

const open = (id) => reduce(initial(), { type: 'lesson', id });

test('the green button alone leads through every lesson, and every screen has words and a note', () => {
  LEARN_LESSONS.forEach((id) => {
    let s = open(id);
    assert.ok(screensOf(s).length >= 5 && screensOf(s).length <= 8);
    const seen = new Set();
    for (let i = 0; s.lesson === id; i++) {
      assert.ok(i < 150, `${id} ${screensOf(s)[s.s]} does not end`);
      seen.add(s.s);
      const { note } = LEARN[id].screens[s.s];
      assert.ok(note.goal && note.min && note.ask.length);
      assert.ok(learnPanel(s).includes('<') && !/undefined|NaN|null/.test(learnPanel(s)), `${id} ${s.s}`);
      const b = learnBeat(s);
      assert.ok(b.title && b.say.length && !/undefined|NaN/.test(b.say.join()));
      const next = b.next?.action ?? { type: 'learn.clap', v: s.learn.last === 1 ? 1 : 0 }; // only the trainer waits for him
      const after = reduce(s, next);
      assert.notEqual(after, s, `${id} ${screensOf(s)[s.s]}: the button does nothing`);
      assert.ok(JSON.stringify(forPhones(after)).length < 3000, 'too long for the relay');
      s = after;
    }
    assert.equal(seen.size, LEARN[id].screens.length);
    assert.equal(LEARN[id].screens.filter((x) => x.note.family).length, 1);
  });
});

test('every button of every screen may be pressed by the phone', () => {
  for (const id of LEARN_LESSONS) for (const x of LEARN[id].screens) for (const name of Object.keys(x.on)) assert.ok(GUEST_ACTIONS.has(`learn.${name}`));
});

test('nonsense from outside changes nothing', () => {
  for (const id of LEARN_LESSONS) {
    let s = open(id);
    for (let k = 0; k < screensOf(s).length; k++) {
      s = reduce(s, { type: 'go', s: k });
      for (const a of [{ type: 'learn.constructor' }, { type: 'learn.pick', i: 99 }, { type: 'learn.ink', i: -1, v: 1 }, { type: 'learn.add', i: 7, d: 3 }, { type: 'learn.step', n: 1e9 }, { type: 'learn.put', x: 'a', y: 1 }, { type: 'learn.thing', i: 9 }]) assert.equal(reduce(s, a), s, `${id} ${k} ${a.type}`);
    }
  }
});

test('start over goes back to the first screen', () => {
  const s = reduce(reduce(reduce(open('see'), { type: 'go', s: 3 }), { type: 'learn.in' }), { type: 'reset' });
  assert.deepEqual([s.lesson, s.s, s.learn], ['see', 0, { k: null }]);
});

test('what the lessons claim is what the sums say', () => {
  assert.equal(nearest({ x: 85, y: 80 }).i, 0);
  assert.ok(changed(1) > 40);
  const tags = [0, 1, 0, 1, 0, 1];
  assert.ok(border(tags) > 18 && border(tags) < 25);
  assert.deepEqual([judge(tags, 28), judge(tags, 15), judge(tags.map((x) => 1 - x), 28)], [0, 1, 1]);
  assert.equal(new Set(groups({ c: 4 })).size, 4);
  assert.ok(sure([], 'apple red') > 90 && sure([], 'apple green') < 20);
  assert.ok(!fairNow([]) && !fairNow(Array(5).fill('apple red')) && fairNow(['apple green', 'pear red']));
  const [lazy, soft, wild] = [0, 1, 2].map(errors);
  assert.ok(wild[0] < 1e-6 && wild[1] > lazy[1] && soft[1] < 1 && soft[1] < lazy[1]);
  let n = { w: [0, 3, 3], k: 0 };
  while (right(n.w) < 5) { n = lessonStep(n); assert.ok(n.k < 30); }
  for (let a = -3; a < 4; a++) for (let b = -3; b < 4; b++) for (let t = 1; t < 5; t++) assert.ok(stairsRight([a, b], t) < 4);
  assert.deepEqual([[0, 0], [1, 0], [0, 1], [1, 1]].map((x) => two(x)[2]), [0, 1, 1, 0]);
  assert.ok(faceScore([...THINGS[1][1]].map(Number)) >= FOUND && faceScore([...THINGS[0][1]].map(Number)) < FOUND && faceScore(Array(144).fill(0)) === 0);
  assert.ok(filtered(Array(64).fill(90), 8, FILTERS.all).every((v) => v === 0));
});

test('applause alone teaches the trick', () => {
  for (const wish of [0, 1, 2]) {
    let s = reduce(open('ways'), { type: 'go', s: 3 });
    let k = 0;
    while (chances(s.learn)[wish] < 0.85) {
      s = reduce(s, { type: 'learn.do' });
      s = reduce(s, { type: 'learn.clap', v: s.learn.last === wish ? 1 : 0 });
      assert.ok(++k < 25, `trick ${wish}`);
    }
  }
});
