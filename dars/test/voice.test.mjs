import test from 'node:test';
import assert from 'node:assert/strict';
import { nextRate, Sender } from '../src/voice/wire.js';

test('the quality follows the line', () => {
  assert.equal(nextRate(96000, 0.5), 128000);
  assert.equal(nextRate(96000, 4), 96000);
  assert.equal(nextRate(96000, 9), 48000);
  assert.equal(nextRate(40000, 30), 32000);
});

test('a relay that has forgotten the voice gets all of it again', async (t) => {
  const have = [];
  let forgot = false;
  t.mock.method(globalThis, 'fetch', async (url, { body }) => {
    const at = +new URL(url).searchParams.get('at');
    if (have.length === 2 && !forgot) (forgot = true), (have.length = 0);
    if (at > have.length) return Response.json({ have: have.length }, { status: 409 });
    have.push(...body.subarray(have.length - at));
    return Response.json({ have: have.length });
  });
  const s = new Sender({ id: 'voice1', type: 'audio/webm', url: (q) => `http://x/voice?${q}`, nudge: 20 });
  s.push(Uint8Array.of(1, 2));
  await new Promise((r) => setTimeout(r, 30));
  s.push(Uint8Array.of(3, 4)), s.end();
  await new Promise((r) => setTimeout(r, 100));
  assert.deepEqual(have, [1, 2, 3, 4]);
  s.heard('got');
});
