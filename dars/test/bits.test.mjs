import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, forPhones, GUEST_ACTIONS } from '../src/state.js';
import { BITS_SCREENS, GOALS, NAME, goalOf, over, wallOf } from '../src/bits/state.js';
import { ABC, letterCode, letterOf, numberOf, plain, readLetter, wordAt } from '../src/bits/letters.js';
import { bitsBeat, BITS_NOTES } from '../src/bits/script.js';
import { coachOf } from '../src/panel/coach/index.js';
import { bitsPanel } from '../src/bits/panel.js';
import { bitsControls } from '../src/bits/teach.js';

const start = () => reduce(initial(), { type: 'lesson', id: 'bits' });
const play = (s, ...actions) => actions.reduce(reduce, s);
const b = (type, rest = {}) => ({ type: `b.${type}`, ...rest });
const go = (name) => ({ type: 'go', s: BITS_SCREENS.indexOf(name) });

function check(s) {
  const beat = bitsBeat(s);
  assert.ok(beat.title && beat.say.length);
  for (const text of [...Object.values(coachOf(s, BITS_SCREENS[s.s], beat)).filter((x) => x !== undefined), bitsPanel(s, 'show'), bitsPanel(s, 'phone'), bitsControls(s), beat.title, ...beat.say, ...(beat.hear ?? []).flat(), beat.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN|\[object|null/.test(text), text);
  assert.ok(JSON.stringify({ k: 'state', v: 999999999, ver: 1799999999, state: forPhones(s) }).length < 3950);
  return beat;
}

test('32 letters, and only the last one does not fit on five lamps', () => {
  assert.equal(new Set(ABC).size, 32);
  assert.deepEqual([...'پرنیه'].map(numberOf), [3, 12, 29, 32, 31]);
  assert.equal(letterOf(0), '');
  assert.equal(plain('  آيينه‌ي  كوچولو 12 ok! '), 'ایینه ی کوچولو');
  assert.equal(plain('ا'.repeat(60)).length, 24);
  assert.deepEqual(wordAt('دوستت دارم', 6), [6, [...'دارم']]);
});

test('the green button leads through the whole lesson', () => {
  let s = start();
  assert.ok(s.turn, 'his phone may press from the start');
  const screens = new Set();
  let ended = false;
  for (let i = 0; i < 160 && !ended; i++) {
    screens.add(s.s);
    const beat = check(s);
    const { q } = s.b;
    let action = beat.next?.action;
    if (q && !over(q)) action = b('guess', { ch: q.t[q.i] });
    else if (BITS_SCREENS[s.s] === 'letter' && !s.b.msg) action = b('letter', { text: 'سلام مامان', w: 0 });
    assert.ok(action, `no way on at «${beat.title}»`);
    const next = reduce(s, action);
    assert.notEqual(next, s, `stuck at «${beat.title}»`);
    ended = next.lesson === 'num'; // the last moment leads to the next lesson
    if (!ended) s = next;
  }
  assert.ok(ended && s.b.msg === 'سلام مامان' && screens.size === 5 && BITS_NOTES.length === 5);
});

test('one lamp has no room for a third message, two lamps have', () => {
  let s = play(start(), b('third'));
  assert.ok(s.b.full);
  s = play(s, b('more'), b('say', { text: 'گشنمه' }), b('say', { text: '<b>"' }));
  assert.deepEqual(s.b.m, ['نه', 'آره', 'گشنمه', '<b>"']);
  assert.ok(!bitsPanel(s).includes('<b>"'));
  assert.equal(reduce(s, b('say', { text: 'x' })), s);
});

test('ی needs the sixth lamp', () => {
  let s = play(start(), go('code'));
  for (const ch of GOALS.slice(0, 3)) {
    for (let i = 0; i < 6; i++) s = reduce(s, b('help'));
    assert.equal(s.b.v, numberOf(ch));
    s = reduce(s, b('next'));
  }
  assert.equal(reduce(s, b('six')), s, 'first he has to find out');
  for (let i = 0; i < 5; i++) s = reduce(s, b('flip', { i }));
  assert.equal(reduce(s, b('flip', { i: 5 })), s);
  s = play(s, b('six'), b('flip', { i: 5 }));
  assert.equal(s.b.v, goalOf(s.b));
});

test('his name goes out, a secret comes in, and nobody sees it too early', () => {
  let s = play(start(), go('name'));
  for (const ch of NAME) {
    for (let i = 0; i < 6; i++) if ((numberOf(ch) >> i) & 1) s = reduce(s, b('flip', { i }));
    s = reduce(s, b('send'));
  }
  assert.ok(s.b.wall && s.b.word === NAME);
  s = reduce(s, b('ask', { text: 'گل زدم' }));
  assert.deepEqual(wallOf(s.b, 'name').map((x) => x.ch), ['؟', '؟']);
  assert.ok(!bitsPanel(s).includes('گل زدم'));
  s = play(s, b('guess', { ch: 'ل' }), b('guess', { ch: 'ل' }));
  assert.deepEqual([s.b.q.i, s.b.q.no], [0, 2]);
  s = play(s, b('guess', { ch: 'گ' }), b('guess', { ch: 'ل' }));
  assert.deepEqual([s.b.q.i, s.b.q.no], [3, 0], 'the space is free');
  assert.ok(over(play(s, b('open')).b.q));
});

test('his letter: the phone sees no answer table, the link holds everything', () => {
  let s = play(start(), go('stamp'), b('pic', { id: 'cat' }), b('rgb', { i: 2 }), go('letter'), b('letter', { text: 'دوستت دارم', w: 0 }));
  assert.ok(!bitsPanel(s, 'phone').includes('b.guess') && bitsPanel(s, 'show').includes('b.guess'));
  assert.ok(!bitsPanel(s, 'show').includes('دوستت'));
  s = reduce(s, b('open'));
  const letter = { text: s.b.msg, pic: s.b.pic, rgb: s.b.rgb, from: 'یاسین' };
  const code = letterCode(letter);
  assert.deepEqual(readLetter(code), letter);
  assert.deepEqual(readLetter(decodeURIComponent(code)), letter);
  for (const bad of ['', '2.AB.0', '1..00000000000000003.x', '1.A.00000000000000003.x', '1.Bz.00000000000000003.x', '1.B.00000000000000000.x', '1.B.0000000000000000g.x']) assert.equal(readLetter(bad), null, bad);
  assert.equal(readLetter('1.B.00000000000000003.%E0%A4%A').text, 'ا');
});

test('the seal can be painted, wrong actions do nothing', () => {
  let s = play(start(), go('stamp'), b('dot', { i: 9, on: true }));
  assert.equal(s.b.pic[1], 2);
  for (const bad of [b('dot', { i: 64, on: true }), b('dot', { i: 9, on: true }), b('rgb', { i: 3 }), b('more'), b('send'), b('letter', { text: 'سلام' }), b('what')]) assert.equal(reduce(s, bad), s);
  s = play(s, b('rgb', { i: 1 }));
  assert.equal(reduce(s, b('rgb', { i: 2 })), s, 'never quite dark');
  assert.ok(!GUEST_ACTIONS.has('b.open') && !GUEST_ACTIONS.has('b.ask') && GUEST_ACTIONS.has('b.dot'));
});
