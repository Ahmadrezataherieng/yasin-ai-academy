import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, screensOf, GUEST_ACTIONS } from '../src/state.js';
import { AMOUNTS, PAINT_SCREENS, RIGHT, SAMPLES, SPOTS } from '../src/paint/state.js';
import { SIZE, cover, drawing, fromInk, paint, snow, wipe } from '../src/paint/mind.js';
import { FILMS, FRAMES } from '../src/paint/frames.js';
import { paintBeat, PAINT_NOTES } from '../src/paint/script.js';
import { paintPanel, CASES } from '../src/paint/panel.js';
import { paintControls } from '../src/paint/teach.js';

const start = () => reduce(initial(), { type: 'lesson', id: 'paint' });
const play = (s, ...actions) => actions.reduce(reduce, s);
const p = (type, rest = {}) => ({ type: `p.${type}`, ...rest });
const go = (name) => ({ type: 'go', s: PAINT_SCREENS.indexOf(name) });
const far = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length;

function check(s) {
  const beat = paintBeat(s);
  assert.ok(beat.title && beat.say.length);
  for (const text of [paintPanel(s), paintPanel(s, { step: 0 }), paintControls(s), beat.title, ...beat.say, ...(beat.hear ?? []).flat(), beat.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN|\[object/.test(text), text);
  return beat;
}

test('the green button leads through the whole lesson', () => {
  let s = start();
  const screens = new Set();
  const titles = [];
  for (let i = 0; i < 90; i++) {
    screens.add(s.s);
    const beat = check(s);
    titles.push(beat.title);
    if (!beat.next) break;
    const next = reduce(s, beat.next.action);
    if (next.lesson === 'duel') break; // the last moment leads to the duel
    assert.notEqual(next, s, `stuck at «${beat.title}»`);
    s = next;
  }
  assert.ok(s.p.end && s.p.hits === RIGHT.length && screens.size === 5 && PAINT_NOTES.length === 5 && CASES.length === RIGHT.length);
  for (const x of ['دوچرخه!', 'کلکِ بزرگ', 'از هیچی، گربه!', 'فقط یه نگاه', 'ماهیِ جن‌زده', 'داره شنا می‌کنه!', 'ولی امروز سخت شده']) assert.ok(titles.includes(x), x);
});

test('the painter really sees through the snow', () => {
  for (const i of SAMPLES) {
    const real = drawing(i);
    const [little, much, only] = [AMOUNTS[0], AMOUNTS[2], AMOUNTS[3]].map((t) => far(wipe(cover(real, t, i + 3), t, 0, [], 1)[1], real));
    assert.ok(little < 0.05 && little < much && much < only, `${i}: ${little} ${much} ${only}`);
    const other = SAMPLES.find((x) => x !== i);
    const guess = wipe(cover(real, AMOUNTS[2], i + 3), AMOUNTS[2], 0, [], 1)[1];
    assert.ok(far(guess, real) < far(guess, drawing(other)), 'its guess is nearer to the hidden drawing than to another one');
  }
});

test('the same snow gives the same painting, other snow another one, and a sketch leads', () => {
  assert.deepEqual(snow(5), snow(5));
  const [a, b, c] = [paint([5], 1, 6), paint([5], 1, 6), paint([5], 2, 6)];
  assert.equal(far(a, b), 0);
  assert.ok(far(a, c) > 0.02);
  const box = Array.from({ length: 28 }, (_, y) => (y === 8 || y === 20 ? 0x1fff << 7 : y > 8 && y < 20 ? (1 << 7) | (1 << 19) : 0));
  const mine = fromInk(box);
  assert.ok(far(paint([2], 3, 6, mine), mine) < far(paint([2], 3, 6), mine), 'the house follows the box');
});

test('films: complete, and pictures from one snow hold together better', () => {
  for (const film of FILMS) {
    const [same, own] = film.map((text) => {
      const u = Buffer.from(text, 'base64');
      assert.equal(u.length, (FRAMES * SIZE * SIZE) / 4);
      const at = (f, i) => (u[(f * SIZE * SIZE + i) >> 2] >> ((i & 3) * 2)) & 3;
      let sum = 0;
      for (let f = 0; f < FRAMES; f++) for (let i = 0; i < SIZE * SIZE; i++) sum += Math.abs(at(f, i) - at((f + 1) % FRAMES, i));
      return sum;
    });
    assert.ok(same * 1.4 < own, `${same} ${own}`);
  }
});

test('free play: words, sketch, mistakes; nonsense does nothing; the state stays small', () => {
  let s = play(start(), { type: 'a.name', text: 'پشمک' }, go('paint'), p('go'));
  assert.equal(s.p.on, false, 'first a word');
  s = play(s, p('say', { i: 1 }), p('say', { i: 7 }), p('say', { i: 3 }));
  assert.deepEqual(s.p.say, [7, 3]);
  s = play(s, p('ink', { d: Array.from({ length: 784 }, (_, i) => i) }), p('go'));
  check(s);
  assert.equal(reduce(s, p('ink', { d: [1] })), s, 'no drawing over a painting');
  const seed = s.p.seed;
  assert.equal(reduce(s, p('looks', { i: 0 })).p.seed, seed);
  const bytes = new TextEncoder().encode(JSON.stringify({ k: 'state', v: 123456789, state: s })).length;
  assert.ok(bytes < 3950, String(bytes));
  assert.deepEqual(play(s, p('wash')).p.ink, []);
  for (const bad of [p('say', { i: 9 }), p('looks', { i: '1' }), p('film', { i: 1 }), p('vote', { v: 1 }), p('what'), p('ink', { d: 'x' })]) assert.equal(reduce(s, bad), s);
  s = play(s, go('safe'), ...Array.from({ length: SPOTS }, (_, i) => p('spot', { i })));
  check(s);
  for (let i = 0; i < 5; i++) check((s = play(s, p('quiz'), p('vote', { v: 1 - RIGHT[i] }))));
  assert.equal(play(s, p('quiz')).p.hits, 0);
  assert.ok(GUEST_ACTIONS.has('p.ink') && !GUEST_ACTIONS.has('p.quiz') && screensOf(s).length === 5);
});

test('coming from the longest time machine: still fits through the relay', () => {
  let s = play(initial(), { type: 'lesson', id: 'time' }, { type: 'go', s: screensOf({ lesson: 'time' }).indexOf('mind') }, { type: 't.fill' }, { type: 't.train' });
  for (let i = 0; i < 8; i++) s = play(s, { type: 't.ask', text: `${i} یه جمله‌ی خیلی خیلی دراز برای امتحان` }, { type: 't.teach', c: i % 4 });
  s = play(s, { type: 'lesson', id: 'paint' }, go('paint'), p('say', { i: 1 }), p('say', { i: 2 }), p('ink', { d: Array.from({ length: 784 }, (_, i) => i) }), { type: 'notice', text: 'ی'.repeat(90) });
  const bytes = new TextEncoder().encode(JSON.stringify({ k: 'state', v: 123456789, state: s })).length;
  assert.ok(bytes < 3950, String(bytes));
});
