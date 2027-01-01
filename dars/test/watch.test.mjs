import test from 'node:test';
import assert from 'node:assert/strict';
import { Watch } from '../src/call/watch.js';

const beat = (id, x = {}) => ({ k: 'seen', v: -1, id, have: 1, page: 'box 0', taps: 1, vis: true, slow: false, ...x });
/** A call that is going well; `say` goes on for some seconds and returns everything that was wrong. */
function call() {
  const w = new Watch();
  w.now = 100000;
  w.count(1, w.now);
  w.shared(1, 'box 0', w.now);
  w.heard(beat('yasin'), w.now);
  w.run = (seconds, beats = []) => {
    const seen = new Set();
    for (let i = 1; i <= seconds; i++) {
      w.now += 1000;
      if (i % 5 === 0) for (const b of beats) w.heard(b, w.now);
      seen.add(w.look(w.now));
    }
    return [...seen].filter(Boolean);
  };
  return w;
}

test('nobody has joined: silence', () => {
  const w = new Watch();
  w.count(0, 1);
  w.online(false, 1);
  assert.equal(w.look(1e9), null);
});

test('the phone goes: after a flicker nothing, after six seconds an alarm, and it ends by itself', () => {
  const w = call();
  assert.deepEqual(w.run(60, [beat('yasin')]), []);
  w.count(0, w.now);
  assert.deepEqual(w.run(5), []);
  w.count(1, w.now);
  assert.deepEqual(w.run(20, [beat('yasin')]), []);
  w.count(0, w.now);
  assert.deepEqual(w.run(8), ['gone']);
  w.count(1, w.now);
  w.heard(beat('yasin'), w.now);
  assert.equal(w.look(w.now), null);
});

test('a line that hangs is found without the relay, a slow one gets more time', () => {
  assert.deepEqual(call().run(13), []);
  assert.deepEqual(call().run(16), ['gone']);
  const slow = call();
  slow.heard(beat('yasin', { slow: true }), slow.now);
  assert.deepEqual(slow.run(24), []);
  assert.deepEqual(slow.run(3), ['gone']);
});

test('a long voice message holds up the sign of life, that is no alarm', () => {
  const w = call();
  assert.deepEqual(w.run(40, [{ k: 'point', md: 'x' }]), []);
});

test('a TV or the phone of the father comes and goes; the pressed phone counts', () => {
  const w = call();
  w.count(2, w.now);
  const tv = beat('ttvv', { taps: 0 });
  assert.deepEqual(w.run(10, [beat('yasin'), tv]), []);
  w.count(1, w.now);
  assert.deepEqual(w.run(40, [beat('yasin')]), []);
  w.count(2, w.now);
  w.heard(tv, w.now);
  w.count(2, w.now);
  assert.deepEqual(w.run(20, [tv]), ['gone'], 'the TV alone is not Yasin');
  w.forget();
  assert.deepEqual(w.run(20, [tv]), []);
});

test('his own line: that is said, and then everybody gets time to come back', () => {
  const w = call();
  w.online(false, w.now);
  w.count(0, w.now);
  assert.deepEqual(w.run(5), []);
  assert.deepEqual(w.run(20), ['mine']);
  w.online(true, w.now);
  assert.deepEqual(w.run(5), []);
  w.count(1, w.now);
  assert.deepEqual(w.run(20, [beat('yasin')]), []);
});

test('another app, and a dark phone that then falls silent', () => {
  const w = call();
  const off = beat('yasin', { vis: false });
  w.heard(off, w.now);
  assert.deepEqual(w.run(7, [off]), []);
  assert.deepEqual(w.run(40), ['away']);
});

test('the page does not arrive', () => {
  const w = call();
  w.shared(2, 'box 1', w.now);
  assert.deepEqual(w.run(9, [beat('yasin')]), []);
  assert.deepEqual(w.run(5, [beat('yasin')]), ['late']);
  w.heard(beat('yasin', { have: 2, page: 'box 1' }), w.now);
  assert.equal(w.look(w.now), null);
  // many small changes, each confirmed a little later
  for (let v = 3; v < 400; v++) {
    w.now += 200;
    w.shared(v, 'box 1', w.now);
    w.heard(beat('yasin', { have: Math.max(2, v - 10), page: 'box 1' }), w.now);
    assert.equal(w.look(w.now), null);
  }
  // another teacher window counts from another number: then the page decides
  w.shared(1, 'box 5', w.now);
  assert.deepEqual(w.run(12, [beat('yasin', { have: 399, page: 'box 1' })]), ['late']);
});
