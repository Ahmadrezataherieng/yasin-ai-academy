// The question from last time, closed lessons and studios, one lesson from the start, help when he is stuck.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GUEST_ACTIONS, LESSONS, forPhones, initial, reduce, screensOf } from '../src/state.js';
import { landsOf, nextStop, questionOf, recapOn } from '../src/way/state.js';
import { wayBeat } from '../src/way/script.js';
import { hintFor } from '../src/panel/stuck.js';

const run = (state, ...list) => list.reduce(reduce, state);
const lesson = (id) => ({ type: 'lesson', id });
const last = (s) => ({ type: 'go', s: screensOf(s).length - 1 });
const finished = (s, id) => { s = run(s, lesson(id)); return run(s, last(s)); };

test('a question from the lesson of last time opens the next call, and only once', () => {
  let old = finished(finished(initial(), 'see'), 'num');
  assert.equal(old.g.last, 'num');
  let s = run(initial(), { type: 'm.load', g: JSON.parse(JSON.stringify(old.g)) }, lesson('way'));
  assert.equal(s.m.old, true);
  assert.equal(wayBeat(s).next.action.type, 'm.recap');
  s = run(s, { type: 'm.recap' });
  assert.ok(recapOn(s));
  assert.equal(questionOf(s.m.re).of, 'num');
  const first = s.g.re;
  s = run(s, { type: 'm.tap', i: 0 }, { type: 'm.tap', i: 1 }, { type: 'm.tap', i: 3 }, { type: 'm.check' }); // 11 = 1 + 2 + 8
  assert.equal(s.m.re.r, true);
  s = run(s, { type: 'm.next' });
  assert.equal(recapOn(s), false);
  assert.equal(s.g.q, null, 'it is not the big quiz');
  assert.notEqual(wayBeat(s).next.action.type, 'm.recap');
  assert.equal(run(s, { type: 'm.load', g: s.g }).m.old, false, 'the page was only loaded again');
  assert.notEqual(run(s, { type: 'm.recap' }).g.re, first, 'another one next time');
  assert.equal(recapOn(run(s, { type: 'm.recap' }, lesson('box'), lesson('way'))), false);
  assert.equal(run(initial(), { type: 'm.load', g: { f: {}, p: {} } }).m.old, false, 'the first call has no last time');
  assert.ok(!GUEST_ACTIONS.has('m.recap') && !GUEST_ACTIONS.has('m.lock') && !GUEST_ACTIONS.has('m.skip') && !GUEST_ACTIONS.has('reset'));
});

test('closed stops stay closed: through lessons, a new start and the next call', () => {
  let s = run(initial(), { type: 'm.lock', id: 'time' }, { type: 'm.lock', id: 'lab-game' }, { type: 'm.lock', id: 'quiz' }, { type: 'm.lock', id: 'nothing' });
  assert.deepEqual(s.g.lock, ['time', 'lab-game']);
  assert.equal(nextStop(landsOf(LESSONS), s.g).id, 'box');
  s = run(s, lesson('num'), { type: 'reset' }, { type: 'm.clear' });
  assert.deepEqual(forPhones(s).g.lock, ['time', 'lab-game']);
  assert.deepEqual(run(initial(), { type: 'm.load', g: s.g }).g.lock, s.g.lock);
  assert.deepEqual(run(s, { type: 'm.lock', id: 'time' }).g.lock, ['lab-game']);
  assert.deepEqual(run(s, { type: 'm.lock', ids: ['time', 'lab-game'], on: false }).g.lock, []);
});

test('only this lesson from the start', () => {
  let s = finished(finished(initial(), 'see'), 'bits');
  s = run(s, { type: 'score', i: 0, d: 1 }, { type: 'hold' }, { type: 'reset', one: true });
  assert.deepEqual([s.lesson, s.s, s.score, s.hold], ['bits', 0, [1, 0], true]);
  assert.deepEqual(s.b, initial().b);
  assert.ok(s.g.f.see & 2, 'the stars of the others stay');
  assert.equal(s.g.f.bits, 1, 'he is in it, no more');
  s = run(s, lesson('talk'), { type: 'a.name', text: 'برقی' });
  const { name } = s.a;
  assert.ok(name);
  assert.equal(run(s, { type: 'reset', one: true }).a.name, name);
  for (const id of LESSONS) assert.equal(run(run(s, lesson(id)), { type: 'go', s: 1 }, { type: 'reset', one: true }).lesson, id);
});

test('help when he is stuck: every page where he works has its line', () => {
  const none = [];
  for (const id of LESSONS) {
    const s = { ...run(initial(), lesson(id)), turn: true };
    for (const screen of screensOf(s)) if (!hintFor(s, screen)) none.push(`${id} ${screen}`);
  }
  assert.deepEqual(none, ['way map', 'way papers', 'time show', 'box power', 'talk gift', 'duel comp', 'duel ai', 'duel cert']);
  const s = { ...run(initial(), lesson('num')), turn: true };
  assert.equal(hintFor({ ...s, turn: false }, 'ten'), '');
  assert.equal(hintFor({ ...s, hold: true }, 'ten'), '');
  assert.equal(hintFor(s, 'ten', { type: 'go', s: 2 }), '', 'his work is done, it is the teacher who goes on');
});
