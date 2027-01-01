import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HEAD, KEY, PIECE, Pace, Parts, fit, pack } from '../src/share/wire.js';

test('a picture comes out of its pieces as it went in', () => {
  const bytes = Uint8Array.from({ length: PIECE * 2 + 5 }, (_, i) => i % 251);
  const pieces = pack({ kind: KEY, n: 70000, w: 1920, h: 1080 }, bytes);
  assert.equal(pieces.length, 3);
  const parts = new Parts();
  assert.equal(parts.take(pieces[0].buffer), null);
  assert.ok(parts.share > 0.4 && parts.share < 0.6);
  assert.equal(parts.take(pieces[1].buffer), null);
  const done = parts.take(pieces[2].buffer);
  assert.deepEqual({ ...done, bytes: 0 }, { kind: KEY, n: 70000, w: 1920, h: 1080, bytes: 0 });
  assert.deepEqual(done.bytes, bytes);
});
test('a picture with a missing piece is not shown, the next one is', () => {
  const [a, b] = [1, 2].map((n) => pack({ kind: KEY, n, w: 2, h: 2 }, new Uint8Array(PIECE + 1)));
  const parts = new Parts();
  assert.equal(parts.take(a[1].buffer), null);
  parts.take(b[0].buffer);
  assert.equal(parts.take(b[1].buffer).n, 2);
  assert.equal(parts.take(new ArrayBuffer(HEAD - 1)), null);
});
test('the size never grows and stays even', () => {
  assert.deepEqual(fit(1366, 768), [1366, 768]);
  assert.deepEqual(fit(2880, 1800), [1920, 1200]);
  assert.deepEqual(fit(1001, 701).map((x) => x % 2), [0, 0]);
});
/** A line with `rate` bytes a second and `trip` ms; every picture has `size` bytes. */
function play(rate, trip, size, ms = 30000) {
  const pace = new Pace();
  let free = 0, n = 0, late = 0;
  const way = [];
  for (let t = 0; t < ms; t += 20) {
    while (way[0]?.at <= t) pace.arrived(way.shift().n, t);
    if (t % 80 === 0 && pace.free(t)) {
      free = Math.max(free, t) + (size / rate) * 1000;
      pace.sent(++n, size, t);
      way.push({ n, at: free + trip });
      late = Math.max(late, t > 5000 ? free + trip - t : 0);
    }
  }
  return { fps: (n * 1000) / ms, late, q: pace.q };
}
test('a weak line gets fewer pictures, never a long queue', () => {
  const good = play(2e6, 60, 20000);
  assert.ok(good.fps > 10 && good.late < 200, JSON.stringify(good));
  const far = play(2e6, 400, 20000);
  assert.ok(far.fps > 8 && far.late < 800, JSON.stringify(far));
  const weak = play(50000, 300, 40000);
  assert.ok(weak.fps > 0.7 && weak.late < 2500 && weak.q <= 34, JSON.stringify(weak));
});
