import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, screensOf, forPhones, GUEST_ACTIONS } from '../src/state.js';
import { AI_SCREENS, PER_KIND, ROUND, brainCode, brainOf, countOf, needOf, readBrain } from '../src/ai/state.js';
import { IN_BOX, NONE, boxed, brain, fromBox, guess, isEmpty, pack, unpack } from '../src/ai/mind.js';
import { POWERS, heart, sign } from '../src/ai/signs.js';
import { aiBeat, AI_NOTES } from '../src/ai/script.js';
import { aiPanel } from '../src/ai/panel.js';
import { aiControls } from '../src/ai/teach.js';

const start = () => reduce(initial(), { type: 'lesson', id: 'ai' });
const play = (s, ...actions) => actions.reduce(reduce, s);
const a = (type, rest = {}) => ({ type: `a.${type}`, ...rest });
const go = (name) => ({ type: 'go', s: AI_SCREENS.indexOf(name) });
const signs = (...powers) => powers.flatMap((i) => [a('power', { i }), a('sample'), a('keep')]);
const dots = (rows) => rows.flatMap((r, y) => Array.from({ length: 28 }, (_, x) => ((r >> (27 - x)) & 1 ? y * 28 + x : -1)).filter((i) => i >= 0));

function check(s) {
  const beat = aiBeat(s);
  assert.ok(beat.title && beat.say.length);
  for (const text of [aiPanel(s), aiControls(s), beat.title, ...beat.say, ...(beat.hear ?? []).flat(), beat.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN|\[object/.test(text), text);
  return beat;
}

test('the green button leads through the whole lesson', () => {
  let s = start();
  assert.equal(s.turn, true); // his phone may draw from the start
  const screens = new Set();
  let versions = 0;
  for (let i = 0; i < 120; i++) {
    screens.add(s.s);
    versions = Math.max(versions, s.a.ver);
    const beat = check(s);
    const next = reduce(s, beat.next.action);
    if (next.lesson === 'ways') break; // the last moment leads to the next lesson
    assert.notEqual(next, s, `stuck at «${beat.title}»`);
    s = next;
  }
  assert.ok(s.a.end && screens.size === 5 && AI_NOTES.length === 5);
  assert.ok(versions >= 3, 'it was fooled and has learned again');
  assert.deepEqual(s.a.best, [ROUND, ROUND]);
});

test('an empty brain knows nothing; three drawings are enough to know new ones', () => {
  for (const three of [[0, 1, 2], [3, 4, 5], [0, 4, 3], [5, 1, 2]]) {
    const { a: ai } = play(start(), ...signs(...three));
    const blank = brain([]);
    const clever = brain(ai.ex);
    let [chance, right] = [0, 0];
    for (let k = 0; k < 3; k++) for (let i = 100; i < 120; i++) {
      chance += guess(blank, sign(three[k], i)).best === k;
      right += guess(clever, sign(three[k], i)).best === k;
    }
    assert.ok(chance < 40 && right >= 56, `${three}: ${chance}, ${right} of 60`);
  }
});

test('a stranger fools it until the box is open', () => {
  let s = play(start(), ...signs(0, 1, 3), go('teach'), a('train'), ...[0, 1, 3].flatMap((p, k) => [a('ink', { d: dots(sign(p, 40 + k)) }), a('tell', { k })]), go('fool'), a('sample', { id: 'strange' }));
  assert.ok(!isEmpty(s.a.ink) && s.a.q === NONE);
  check(s);
  assert.equal(brainOf(s.a).many, 3); // it cannot even say "none"
  s = play(s, a('tell', { k: NONE }), a('box'), a('train'));
  const now = brainOf(s.a);
  assert.ok(now.box > 80 && now.box <= IN_BOX);
  const strangers = Array.from({ length: IN_BOX }, (_, i) => fromBox(i)).filter((rows) => guess(now, rows).best === NONE).length;
  assert.ok(strangers > 95, `${strangers}`);
  let right = 0;
  for (const [k, p] of [0, 1, 3].entries()) for (let i = 100; i < 120; i++) right += guess(now, sign(p, i)).best === k;
  assert.ok(right >= 55, `its own signs: ${right} of 60`);
});

test('a sign that looks like a drawing in the box stays his sign', () => {
  const ink = (rows) => a('ink', { d: dots(rows) });
  const s = play(start(), a('power', { i: 4 }), ink(boxed('sun', 2)), a('keep'), a('power', { i: 2 }), ink(heart()), a('keep'), a('power', { i: 1 }), ink(boxed('house', 1)), a('keep'), go('teach'), a('train'), go('fool'), a('sample', { id: 'strange' }), a('tell', { k: NONE }), a('box'), a('train'));
  [boxed('sun', 2), heart(), boxed('house', 1)].forEach((rows, k) => assert.equal(guess(brainOf(s.a), rows).best, k));
});

test('he tells the truth, it becomes an example, and wrong names make a wrong brain', () => {
  let s = play(start(), ...signs(0, 1, 3), go('teach'), a('train'));
  const before = s.a.ex.length;
  s = play(s, a('ink', { d: dots(sign(1, 77)) }), a('tell', { k: 1 }));
  assert.deepEqual([s.a.ok, s.a.no, s.a.ex.length], [1, 0, before + 1]);
  assert.ok(isEmpty(s.a.ink));
  const mixed = s.a.ex.map((x) => `${(+x[0] + 1) % 3}${x.slice(1)}`);
  assert.equal(guess(brain(mixed), sign(1, 80)).best, 2);
  for (let i = 0; i < 20; i++) s = play(s, a('sample'), a('tell', { k: 0 }));
  assert.equal(countOf(s.a, 0), PER_KIND);
  check(s);
});

test('the game: the right sign hits, a wrong one and scribbles do not, and late is late', () => {
  let s = play(start(), go('game'), a('go', { w: 0 }));
  assert.ok(s.a.tr >= 3, 'who jumps ahead gets ready signs');
  const { id } = s.a.g;
  const need = needOf(id, 0);
  s = play(s, a('ink', { d: dots(sign(s.a.sp[(need + 1) % 3], 90)) }), a('cast', { id, n: 0 }));
  assert.deepEqual([s.a.g.n, s.a.g.hits, s.a.g.last[2]], [0, 0, 0]);
  check(s);
  s = play(s, a('sample'), a('cast', { id, n: 0 }));
  assert.deepEqual([s.a.g.n, s.a.g.hits], [1, 1]);
  assert.equal(play(s, a('miss', { id, n: 0 })), s); // every window reports the same monster
  s = play(s, a('miss', { id, n: 1 }), a('miss', { id, n: 1 }));
  assert.deepEqual([s.a.g.n, s.a.g.hits], [2, 1]);
  for (let n = 2; n < ROUND; n++) check(s = play(s, a('miss', { id, n })));
  assert.deepEqual(s.a.best, [1, null]);
  for (let i = 1; i < 60; i++) for (let n = 1; n < ROUND; n++) assert.notEqual(needOf(i, n), needOf(i, n - 1));
});

test('the link holds everything it has learned from', () => {
  let s = play(start(), a('name', { text: 'پشمک‌خان' }), ...signs(5, 0, 2), go('teach'), a('train'), go('fool'), a('sample', { id: 'strange' }), a('tell', { k: NONE }), a('box'), a('train'));
  const code = brainCode(s.a);
  const back = readBrain(code);
  assert.equal(back.name, s.a.name);
  assert.deepEqual([back.sp, back.ex, back.bx], [s.a.sp, s.a.ex, true]);
  assert.deepEqual(guess(brain(back.ex, back.bx), sign(0, 200)), guess(brainOf(s.a), sign(0, 200)));
  for (const bad of ['', '1', '2' + code.slice(1), code.replace('.5', '.9'), '1.0120.AAAA.x', `1.0010.${s.a.ex.join('')}.x`, `1.0120.${s.a.ex[0]}.x`, '1.0120.' + '<'.repeat(204) + '.x']) assert.equal(readBrain(bad), null, bad);
  assert.ok(!/[<>]/.test(readBrain(`1.0120.${s.a.ex.slice(0, 3).join('')}.%3Cb%3E`).name));
  // a link that is out in the world must always open
  const old = `1.0120.${[0, 1, 2].map((k) => k + pack(sign(k))).join('')}.%D9%BE%D8%B4%D9%85%DA%A9`;
  assert.equal(readBrain(old).name, 'پشمک');
});

test('a kept drawing stays what it was', () => {
  for (let i = 0; i < 6; i++) assert.equal(pack(unpack(pack(sign(i, 5)))), pack(sign(i, 5)));
  assert.equal(POWERS.length, 6);
});

test('the biggest state still fits through the relay', () => {
  let s = play(start(), a('name', { text: 'پشمک‌خان' }), ...signs(0, 1, 3), go('teach'), a('train'), go('fool'));
  for (let i = 0; i < 8; i++) for (const k of [0, 1, 2, NONE]) s = play(s, a('sample', { id: 'strange' }), a('tell', { k }));
  assert.equal(s.a.ex.length, PER_KIND * 4);
  s = play(s, a('box'), a('train'), go('game'), a('go', { w: 1 }), a('ink', { d: Array.from({ length: 784 }, (_, i) => i) }), { type: 'notice', text: 'ی'.repeat(90) });
  const size = new TextEncoder().encode(JSON.stringify({ k: 'state', v: 123456789, ver: 1234567890, state: forPhones(s) })).length;
  assert.ok(size < 3900, String(size));
});

test('nonsense does nothing, and only the teacher starts over', () => {
  let s = play(start(), ...signs(0, 1, 3), go('teach'));
  for (const bad of [a('ink', { d: 'x' }), a('power', { i: 9 }), a('keep'), a('tell', { k: 0 }), a('box'), a('cast', { id: 1, n: 0 }), a('load', { code: 'x' }), a('what')]) assert.equal(reduce(s, bad), s);
  assert.equal(reduce(s, a('name', { text: '<b>پشمک' })).a.name, 'bپشمک');
  assert.ok(!GUEST_ACTIONS.has('a.fresh') && !GUEST_ACTIONS.has('a.load') && GUEST_ACTIONS.has('a.ink') && GUEST_ACTIONS.has('a.cast'));
  for (const name of AI_SCREENS) check(play(start(), go(name))); // jumping ahead works everywhere
  assert.equal(screensOf(s), AI_SCREENS);
});
