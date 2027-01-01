import test from 'node:test';
import assert from 'node:assert/strict';
import { answerOf, noCalls, seeCalls, takeCall } from '../src/call/inbox.js';

const call = (what, id, ago = 0) => ({ what, id, ago });

test('a repeated message is one call, and a second press of the same kind counts', () => {
  let box = takeCall(noCalls(), call('sound', 'aaaaaa', 3), 10000);
  assert.deepEqual(box.open, [{ what: 'sound', id: 'aaaaaa', at: 7000, n: 1 }]);
  assert.equal(takeCall(box, call('sound', 'aaaaaa'), 12000), box);
  box = takeCall(box, call('sound', 'bbbbbb'), 20000);
  assert.equal(box.open.length, 1);
  assert.equal(box.open[0].n, 2);
  box = takeCall(box, call('stuck', 'cccccc'), 21000);
  assert.deepEqual(box.open.map((x) => x.what), ['stuck', 'sound']);
});

test('seen: the list is empty, the phone is told, and a late copy does not ring again', () => {
  const open = takeCall(noCalls(), call('wait', 'aaaaaa'));
  assert.deepEqual(answerOf(open), { got: ['aaaaaa'], seen: [] });
  const box = seeCalls(open);
  assert.deepEqual(answerOf(box), { got: [], seen: ['aaaaaa'] });
  assert.equal(takeCall(box, call('wait', 'aaaaaa')), box);
  assert.equal(seeCalls(box), box);
  assert.equal(answerOf(noCalls()), undefined);
});

test('old, unknown and broken calls are left out', () => {
  const box = noCalls();
  for (const m of [null, {}, call('sound', 'aaaaaa', 999), call('sound', 'aaaaaa', -5), call('toString', 'aaaaaa'), call('<b>', 'aaaaaa'), call('sound', '<img>'), { what: 'sound', id: 'aaaaaa' }]) assert.equal(takeCall(box, m), box);
});
