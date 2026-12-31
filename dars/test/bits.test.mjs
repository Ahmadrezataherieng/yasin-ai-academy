import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, GUEST_ACTIONS } from '../src/state.js';
import { BITS_SCREENS, GOALS, cardOf, bytesOf } from '../src/bits/state.js';
import { bitsBeat, BITS_NOTES } from '../src/bits/script.js';
import { bitsPanel } from '../src/bits/panel.js';
import { bitsControls } from '../src/bits/teach.js';

const start = () => reduce(initial(), { type: 'lesson', id: 'bits' });
const play = (s, ...actions) => actions.reduce(reduce, s);
const b = (type, rest = {}) => ({ type: `b.${type}`, ...rest });
const go = (name) => ({ type: 'go', s: BITS_SCREENS.indexOf(name) });

function check(s) {
  const beat = bitsBeat(s);
  assert.ok(beat.title && beat.say.length);
  for (const text of [bitsPanel(s), bitsControls(s), beat.title, ...beat.say, ...(beat.hear ?? []).flat(), beat.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN|\[object/.test(text), text);
  return beat;
}

test('the green button leads through the whole lesson', () => {
  let s = start();
  const screens = new Set();
  let ended = false;
  for (let i = 0; i < 120; i++) {
    screens.add(s.s);
    const beat = check(s);
    if (BITS_SCREENS[s.s] === 'trick' && s.b.k !== null && s.b.k < 5) {
      s = reduce(s, b('say', { k: s.b.k, on: s.b.k % 2 === 0 }));
      continue;
    }
    if (!beat.next) {
      ended = true;
      break;
    }
    const next = reduce(s, beat.next.action);
    if (next.lesson === 'ai') { // the last moment leads to the next lesson
      ended = true;
      break;
    }
    assert.notEqual(next, s, `stuck at «${beat.title}»`);
    s = next;
  }
  assert.ok(ended && s.b.end && screens.size === 5 && BITS_NOTES.length === 5);
});

test('every goal can be built, and help builds it', () => {
  let s = play(start(), go('num'));
  for (const [goal] of GOALS) {
    for (let i = 0; i < 8; i++) s = reduce(s, b('help'));
    assert.equal(s.b.v, goal);
    s = reduce(s, b('next'));
  }
  s = play(s, b('all', { on: true }), b('plus'));
  assert.deepEqual([s.b.v, s.b.spill], [0, true]);
});

test('the magic trick finds every number', () => {
  for (let x = 1; x <= 31; x++) {
    let s = play(start(), go('trick'), b('trick'));
    for (let k = 0; k < 5; k++) s = reduce(s, b('say', { k, on: cardOf(k).includes(x) }));
    assert.equal(s.b.yes, x);
  }
  for (let k = 0; k < 5; k++) assert.equal(cardOf(k)[0], 2 ** k, 'the first number of a card is its lamp');
});

test('letters become their real bytes and the wall never overflows', () => {
  assert.deepEqual(bytesOf('YASIN'), [89, 65, 83, 73, 78]);
  let s = play(start(), go('char'), b('word', { text: 'احمدرضا<b>' }));
  assert.equal(s.b.word, 'احمدر');
  assert.equal(reduce(s, b('key', { ch: 'ی' })), s);
  check(s);
});

test('a picture can be painted, wrong actions do nothing', () => {
  let s = play(start(), go('pic'), b('dot', { i: 9, on: true }));
  assert.equal(s.b.pic[1], 2);
  for (const bad of [b('dot', { i: 64, on: true }), b('dot', { i: 9, on: true }), b('rgb', { i: 3 }), b('more'), b('say', { k: 0, on: true }), b('what')]) assert.equal(reduce(s, bad), s);
  assert.ok(!GUEST_ACTIONS.has('b.end') && GUEST_ACTIONS.has('b.dot'));
});
