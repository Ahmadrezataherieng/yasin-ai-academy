import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, initial, reduce, screensOf } from '../src/state.js';
import { LANDS } from '../src/way/list.js';
import { CALLS, callOf, storyAt } from '../src/way/story.js';
import { episode, foundClues, initialGot, landsOf, lessonAfter, nextStop, total } from '../src/way/state.js';
import { calls, extras } from '../src/extra/guide.js';

const way = LANDS.filter((x) => !x.extra).flatMap((x) => x.stops).filter((x) => !x.lesson).map((x) => x.id);
const done = (...ids) => ({ ...initialGot(), f: Object.fromEntries(ids.map((id) => [id, 7])) });

test('one story: calls, map and lesson list have the same order, and nothing is lost', () => {
  assert.deepEqual(CALLS.flatMap((x) => x.ids), way);
  assert.deepEqual(LESSONS.filter((id) => way.includes(id)), way);
  assert.deepEqual(new Set([...way, ...extras().map((x) => x.id)]), new Set(LESSONS.slice(1)));
  for (const x of calls()) {
    for (const key of ['role', 'act', 'open', 'wow', 'end']) assert.ok(x[key]?.length > 2, `${x.id} ${key}`);
    assert.ok(x.min <= 45 && x.rows.every((y) => y?.test && y.home), x.id);
    for (const name of x.skip) assert.ok(screensOf(reduce(initial(), { type: 'lesson', id: x.id })).includes(name), name);
    assert.ok(!x.lab || LANDS.find((l) => l.id === 'lab').stops.some((y) => y.id === x.lab), x.lab);
  }
});

test('next lesson: past the extras, from an extra back to the way, past what is closed', () => {
  assert.equal(lessonAfter(LESSONS, 'ai', initialGot()), 'talk');
  assert.equal(lessonAfter(LESSONS, 'ai', { ...initialGot(), lock: ['talk'] }), 'paint');
  assert.equal(lessonAfter(LESSONS, 'net', done('time', 'box')), 'bits');
  assert.equal(lessonAfter(LESSONS, 'duel', initialGot()), 'way');
  assert.equal(lessonAfter(LESSONS, 'zoo', done(...way)), 'way');
  assert.equal(nextStop(landsOf(LESSONS), done(...way)).id, 'quiz');
});

test('clues and roles come one by one; extras only add stars', () => {
  assert.equal(episode(initialGot()).role, 'کارگردان');
  assert.equal(foundClues(done('time')).length, 1);
  assert.equal(foundClues(done('time', 'ways')).length, 1, 'an extra brings no clue');
  assert.equal(episode(done(...way)), null);
  const [a, b] = [done('time'), done('time', 'net', 'lab-maze')].map((g) => total(landsOf(LESSONS), g));
  assert.deepEqual([b.stars, b.of, b.bonus, b.points], [a.stars, a.of, 6, a.points + 60]);
});

test('the last sentence stands on the last page of the call, in the film on the premiere', () => {
  for (const id of LESSONS) {
    const s = reduce(initial(), { type: 'lesson', id });
    const list = screensOf(s).map((_, i) => storyAt(id, screensOf(s), i));
    const call = callOf(id);
    assert.equal(list.filter((x) => x.open).length, call?.ids[0] === id ? 1 : 0, id);
    assert.equal(list.some((x) => x.end), call?.ids.at(-1) === id, id);
  }
  assert.ok(storyAt('time', ['cast', 'shots', 'voice', 'show', 'mind'], 3).end);
});
