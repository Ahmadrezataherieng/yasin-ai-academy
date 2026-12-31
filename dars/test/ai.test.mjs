import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, screensOf, GUEST_ACTIONS } from '../src/state.js';
import { AI_SCREENS, SAMPLES } from '../src/ai/state.js';
import { MINE, AMOUNTS, EXAM, PILE, PRIZE_AT, brain, guess, heaps, kicks, kindOf } from '../src/ai/mind.js';
import { aiBeat, AI_NOTES } from '../src/ai/script.js';
import { aiPanel } from '../src/ai/panel.js';
import { aiControls } from '../src/ai/teach.js';

const start = () => reduce(initial(), { type: 'lesson', id: 'ai' });
const play = (s, ...actions) => actions.reduce(reduce, s);
const a = (type, rest = {}) => ({ type: `a.${type}`, ...rest });
const go = (name) => ({ type: 'go', s: AI_SCREENS.indexOf(name) });
const truth = MINE.map(kindOf);
const taught = truth.map((kind, i) => a('label', { i, kind }));

function check(s) {
  const beat = aiBeat(s);
  assert.ok(beat.title && beat.say.length);
  for (const text of [aiPanel(s), aiControls(s), beat.title, ...beat.say, ...(beat.hear ?? []).flat(), beat.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN|\[object/.test(text), text);
  return beat;
}

test('the green button leads through the whole lesson', () => {
  let s = start();
  const screens = new Set();
  for (let i = 0; i < 120; i++) {
    screens.add(s.s);
    const beat = check(s);
    const next = reduce(s, beat.next.action);
    if (next.lesson === 'talk') break; // the last moment leads to the next lesson
    assert.notEqual(next, s, `stuck at «${beat.title}»`);
    s = next;
  }
  assert.ok(s.a.end && screens.size === 5 && AI_NOTES.length === 5);
});

test('it really learns: more examples, better marks; wrong names, wrong answers', () => {
  const marks = AMOUNTS.map((n) => brain(n, truth).right);
  assert.ok(marks[0] < 30 && marks[1] > marks[0] && marks[2] > marks[1] && marks[3] >= marks[2] && marks[3] >= 52, String(marks));
  assert.ok(brain(540, truth, true).right < 30);
  assert.ok(!EXAM.some((id) => MINE.includes(id)));
  const { net } = brain(540, truth);
  ['cat', 'apple', 'fish'].forEach((id, k) => assert.equal(guess(net, SAMPLES[id]()).best, k));
});

test('without names it finds the three kinds, except one or two', () => {
  const { owner, done } = heaps(3, 20);
  assert.ok(done);
  const sure = [0, 1, 2].reduce((sum, k) => sum + Math.max(...[0, 1, 2].map((kind) => PILE.filter((id, i) => owner[i] === k && kindOf(id) === kind).length)), 0);
  assert.ok(sure >= 24 && sure < PILE.length);
});

test('small and middle steps reach the star, big ones never do', () => {
  PRIZE_AT.forEach((x, round) => {
    const first = (size) => kicks(size, 40, round).findIndex((k) => k.prize === 100);
    assert.ok(first(1) > 3 && first(1) < 12 && first(0) > first(1) && first(2) === -1);
    let s = play(start(), go('prize'), ...Array(round).fill(a('again')), ...Array(Math.round(Math.abs(x) * 5)).fill(a('turn', { d: Math.sign(x) })), a('kick'));
    check(s);
    assert.match(aiPanel(s), /صد!/);
  });
});

test('the biggest state still fits through the relay', () => {
  let s = play(initial(), { type: 'lesson', id: 'time' }, { type: 'go', s: screensOf({ lesson: 'time' }).indexOf('mind') }, { type: 't.fill' }, { type: 't.train' });
  for (let i = 0; i < 8; i++) s = play(s, { type: 't.ask', text: `${i} یه جمله‌ی خیلی خیلی دراز برای امتحان` }, { type: 't.teach', c: i % 4 });
  s = play(s, { type: 'lesson', id: 'ai' }, a('name', { text: 'پشمک‌خان' }), go('teach'), ...taught, go('prize'), ...Array(20).fill(a('kick')), go('draw'), a('ink', { d: Array.from({ length: 784 }, (_, i) => i) }), { type: 'notice', text: 'ی'.repeat(90) });
  assert.ok(new TextEncoder().encode(JSON.stringify({ k: 'state', v: 123456789, state: s })).length < 3900);
});

test('drawing from the phone, and nonsense does nothing', () => {
  let s = play(start(), go('teach'), ...taught, go('draw'), a('ink', { d: [0, 29, 783, 784, -1, 'x'] }));
  assert.deepEqual([s.a.ink[0], s.a.ink[1], s.a.ink[27]], [2 ** 27, 2 ** 26, 1]);
  assert.equal(s.a.lab.length, 6, 'the brain Yasin taught is still there');
  for (const bad of [a('ink', { d: [0] }), a('ink', { d: 'x' }), a('sample', { id: 'toString' }), a('label', { i: 6, kind: 0 }), a('what')]) assert.equal(reduce(s, bad), s);
  s = reduce(s, a('name', { text: '<b>پشمک' }));
  assert.equal(s.a.name, 'bپشمک');
  assert.ok(!GUEST_ACTIONS.has('a.end') && !GUEST_ACTIONS.has('a.curtain') && GUEST_ACTIONS.has('a.ink'));
});

test('every heap count and every free moment has words', () => {
  for (const c of [2, 3, 4]) {
    let s = play(start(), go('alone'), a('round'), a('heaps', { c }));
    for (let i = 0; i < 20; i++) check(s = reduce(s, a('round')));
    check(play(s, ...Array.from({ length: c }, (_, k) => a('call', { k }))));
  }
  for (const id of Object.keys(SAMPLES)) check(play(start(), go('draw'), a('sample', { id })));
});
