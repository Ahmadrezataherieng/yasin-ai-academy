import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { GUEST_ACTIONS, LESSONS, forPhones, initial, reduce, screensOf } from '../src/state.js';
import { LANDS } from '../src/way/list.js';
import { QUESTIONS } from '../src/way/questions.js';
import { WAY_NOTES, wayBeat } from '../src/way/script.js';
import { WAY_SCREENS, landsOf, learned, nextStop, questionOf, starsOf, total } from '../src/way/state.js';

const play = (s, ...list) => list.reduce(reduce, s);
const go = (s) => ({ type: 'go', s });
const to = (id) => ({ type: 'lesson', id });
const m = (type, rest) => ({ type: `m.${type}`, ...rest });
const way = (...list) => play(initial(), to('way'), ...list);
const stops = LANDS.flatMap((x) => x.stops);
const spoken = (s) => {
  const b = wayBeat(s);
  for (const text of [b.title, ...b.say, ...(b.hear ?? []).flat(), b.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN|\[object/.test(text), text);
};

test('the list: every stop has a picture, a short name and a sentence', async () => {
  const pics = (await readdir(new URL('../src/way/pics', import.meta.url))).map((x) => x.replace('.webp', ''));
  const packed = await readFile(new URL('../src/way/pics.js', import.meta.url), 'utf8');
  assert.equal(new Set(stops.map((x) => x.id)).size, stops.length);
  for (const x of stops) {
    assert.ok(x.lab || pics.includes(x.pic) && packed.includes(`./pics/${x.pic}.webp`), x.pic);
    assert.ok([...x.t].length <= 16, x.t);
    if (!x.lesson) assert.ok(x.learn.length > 10 && !/[.]$/.test(x.learn), x.id);
  }
  for (const id of LESSONS.slice(1)) assert.ok(stops.some((x) => x.id === id), `${id} is not on the map`);
});

test('the questions have one clear answer', () => {
  for (const x of QUESTIONS) {
    assert.ok(stops.some((y) => y.id === x.of), x.of);
    assert.ok(x.q && x.why, x.q);
    if (x.kind === 'lamps') assert.ok(x.v > 0 && x.v < 2 ** x.n && x.n <= 5);
    else if (x.kind === 'order') assert.deepEqual([...x.seq].sort(), x.a.map((_, i) => i)), assert.notDeepEqual(x.seq, x.a.map((_, i) => i));
    else assert.ok(x.a[x.ok] && x.a.length >= 3 && x.a.length <= 4);
  }
});

test('stars: one for opening, one for the last page, one for his own work, and they stay', () => {
  let s = play(initial(), to('num'));
  assert.equal(starsOf('num', s.g), 1);
  s = play(s, go(screensOf(s).length - 1));
  assert.equal(starsOf('num', s.g), 2);
  const phone = play(initial(), to('ai'), to('num'));
  assert.equal(starsOf('ai', phone.g), 1);
  s = reduce({ ...s, n: { ...s.n, id: 77 } }, go(0));
  assert.equal(starsOf('num', s.g), 3);
  s = play(s, to('way'), to('num'), { type: 'reset' }, to('way'));
  assert.equal(starsOf('num', s.g), 3);
  assert.equal(s.m.land, 0);
  assert.equal(nextStop(landsOf(LESSONS), s.g).id, 'time');
  assert.deepEqual(learned(landsOf(LESSONS), s.g).flatMap((x) => x.stops).map((x) => x.id), ['num']);
  assert.equal(play(s, m('clear')).g.f.num, undefined);
});

test('what was kept is joined, never lost, and rubbish does no harm', () => {
  const s = way(m('load', { g: { f: { box: 7, nobody: 7, ai: 'x' }, p: { box: 3 }, q: [3, 4] } }), m('load', { g: { f: { box: 1, ai: 2 }, q: [1, 4] } }), m('load', { g: null }), m('load', { g: { q: [9, 4] } }));
  assert.deepEqual(s.g.f, { box: 7, ai: 2 });
  assert.deepEqual(s.g.q, [3, 4]);
});

test('the quiz: only known lessons, right at once counts, the best result stays', () => {
  let s = way(go(1), m('load', { g: { f: { box: 1, bits: 1, num: 1 } } }), m('start'));
  assert.deepEqual([...new Set(s.m.q.l.map((i) => QUESTIONS[i].of))], ['box', 'bits', 'num']);
  spoken(s);
  const answer = (s, miss) => {
    const x = questionOf(s.m.q);
    const list = x.kind === 'lamps' ? [...Array(x.n).keys()].filter((i) => x.v & (1 << i)).map((i) => m('tap', { i })).concat(m('check')) : x.kind === 'order' ? x.seq.map((i) => m('tap', { i })) : [m('tap', { i: x.ok })];
    if (miss) list.unshift(x.kind === 'lamps' ? m('check') : m('tap', { i: x.kind === 'order' ? x.seq.at(-1) : (x.ok + 1) % x.a.length }));
    assert.equal(reduce(s, m('next')), s, 'no way past a question');
    s = play(s, ...list);
    assert.ok(s.m.q.r);
    spoken(s);
    return reduce(s, m('next'));
  };
  const n = s.m.q.l.length;
  for (let i = 0; i < n; i++) s = answer(s, i === 0);
  assert.ok(s.m.q.end);
  spoken(s);
  assert.deepEqual(s.g.q, [n - 1, n]);
  s = play(s, m('start'));
  for (let i = 0; i < n; i++) s = answer(s, true);
  assert.deepEqual(s.g.q, [n - 1, n]);
  assert.equal(starsOf('quiz', s.g), 2);
  assert.equal(total(landsOf(LESSONS), s.g).points, (3 + 2) * 10 + (n - 1) * 5);
});

test('studios leave their stars', () => {
  const s = way(m('star', { id: 'box', n: 3 }), m('star', { id: 'net', n: 2 }), m('star', { id: 'maze', n: 9 }), m('star', { id: 'net', n: 1 }));
  assert.deepEqual(s.g.f, { 'lab-net': 3 }); // a lesson earns them by itself, and nothing gets less
  assert.equal(stops.filter((x) => x.lab).length, 8);
});

test('his phone: small messages, no turning of pages, no taking stars', () => {
  const s = way(m('load', { g: { f: Object.fromEntries(stops.map((x) => [x.id, 7])), p: Object.fromEntries(stops.map((x) => [x.id, 1023])) } }), go(1), m('start'));
  assert.ok(new TextEncoder().encode(JSON.stringify(forPhones(s))).length < 2500);
  for (const type of ['m.load', 'm.clear', 'go', 'lesson']) assert.ok(!GUEST_ACTIONS.has(type), type);
  assert.equal(WAY_NOTES.length, WAY_SCREENS.length);
  for (const i of [0, 1, 2]) spoken(way(go(i))), spoken(play(s, go(0), go(i)));
});

test('the two pages: he waits until they are given, and only the teacher gives them', () => {
  let s = way(go(2));
  spoken(s);
  assert.ok(!GUEST_ACTIONS.has('m.give'));
  assert.equal(reduce(s, m('give')), s);
  assert.equal(reduce(s, m('give', { cert: 'abcdef12', sheet: '"><b>' })), s);
  s = reduce(s, m('give', { cert: 'abcdef12', sheet: 'abcdef34' }));
  spoken(s);
  assert.deepEqual(forPhones(s).m.give, { cert: 'abcdef12', sheet: 'abcdef34' });
  assert.equal(reduce(s, m('give', { off: true })).m.give, null);
});
