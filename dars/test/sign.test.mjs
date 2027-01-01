import test from 'node:test';
import assert from 'node:assert/strict';
import { signOf } from '../src/call/sign.js';
import { LESSONS } from '../src/state.js';

test('the next page and the first page of another lesson have another sign', () => {
  const room = 'a1b2c3d4e5f60718';
  for (const [i, lesson] of LESSONS.entries()) {
    for (let s = 0; s < 14; s++) assert.notEqual(signOf(room, { lesson, s }), signOf(room, { lesson, s: s + 1 }));
    if (i) assert.notEqual(signOf(room, { lesson, s: 0 }), signOf(room, { lesson: LESSONS[i - 1], s: 0 }));
  }
});
