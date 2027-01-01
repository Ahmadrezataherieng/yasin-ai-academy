import test from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, screensOf } from '../src/state.js';
import { COACH, coachOf } from '../src/panel/coach/index.js';

test('every page of a lesson with a script has all parts to read aloud', () => {
  for (const [id, pages] of Object.entries(COACH)) {
    if (!Object.keys(pages).length) continue; // its words are not written yet, or stand in its script.js
    const s = reduce(initial(), { type: 'lesson', id });
    assert.deepEqual(Object.keys(pages), [...screensOf(s)], id);
    screensOf(s).forEach((screen, i) => {
      const row = coachOf(reduce(s, { type: 'go', s: i }), screen, {});
      for (const key of ['like', 'do', 'ok', 'no', 'mute', 'then']) assert.ok(typeof row[key] === 'string' && row[key].length > 8 && !/undefined|NaN|null/.test(row[key]), `${id} ${screen} ${key}`);
      assert.ok(row.like.length < 330, `${id} ${screen}: too long to read while talking`);
    });
  }
});

test('the words of the moment win over the row of the page', () => {
  assert.equal(coachOf(reduce(initial(), { type: 'lesson', id: 'time' }), 'cast', { ok: 'آفرین!' }).ok, 'آفرین!');
});
