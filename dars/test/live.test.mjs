import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer as Ear, Pace, pack, unpack } from '../src/live/wire.js';

test('a message comes out as it went in, rubbish does not', () => {
  const frames = [Uint8Array.of(1, 2, 3), Uint8Array.of(), Uint8Array.of(9)];
  const m = unpack(pack({ life: 65535, seq: 70000, ack: 5, frames }).buffer);
  assert.deepEqual([m.life, m.seq, m.ack], [65535, 70000, 5]);
  assert.deepEqual(m.frames.map((f) => [...f]), [[1, 2, 3], [], [9]]);
  assert.equal(unpack(pack({ life: 1, seq: 1, ack: 1, frames }).buffer.slice(0, 15)), null);
  assert.equal(unpack(new ArrayBuffer(3)), null);
});

test('less sound on a line that is slowing down, more on a good one, nothing into a dead one', () => {
  const p = new Pace();
  let now = 1000;
  const run = (ms, rtt) => { for (const end = now + ms; now < end; now += 60) { p.sent(now, now); p.heard(now - rtt, now); p.step(now); } };
  run(20000, 120);
  assert.equal(p.rate, 96000);
  run(4000, 720);
  assert.ok(p.rate <= 36000, `${p.rate}`);
  assert.equal(p.stuck(now), false);
  for (let i = 0; i < 30; i++) p.sent(now, now), (now += 60);
  assert.equal(p.stuck(now), true);
  const far = new Pace(); // far away is not bad
  now = 1000;
  for (; now < 20000; now += 60) far.sent(now, now), far.heard(now - 600, now), far.step(now);
  assert.ok(far.rate > 48000);
});

const FRAME = 960;
const say = (v) => new Float32Array(FRAME).fill(v);
/** Plays `ms` while frames come whenever `at(i)` says (ms). */
function play(ear, ms, at, v = 0.5) {
  const out = new Float32Array(128);
  let i = 0, silent = 0, started = false;
  for (let t = 0; t < ms * 48; t += 128) {
    while (at(i) * 48 <= t) ear.push(say(v)), i++;
    ear.pull(out);
    started ||= ear.playing;
    if (started && !ear.playing) silent += 128 / 48;
  }
  return silent;
}
test('bundles of three frames play without a hole', () => {
  const ear = new Ear();
  assert.equal(play(ear, 20000, (i) => Math.floor(i / 3) * 60), 0);
  assert.equal(ear.gaps, 0);
});
test('learns to wait on a bad line, and comes back to short waiting', () => {
  const ear = new Ear();
  const lumps = (i) => { const k = Math.ceil((i * 20) / 400); return k * 400 + (k % 3 ? 0 : 250); }; // half a second at once, every third one late
  play(ear, 20000, lumps);
  const early = ear.gaps;
  assert.ok(early > 0 && early < 6, `${early}`);
  play(ear, 10000, lumps);
  assert.ok(ear.gaps - early <= 1);
  play(ear, 60000, (i) => i * 20, 0.001);
  assert.ok(ear.size / 48 < 200, `still ${ear.size / 48} ms behind`);
});
test('after a break it does not stay behind', () => {
  const ear = new Ear();
  play(ear, 2000, (i) => i * 20);
  for (let i = 0; i < 200; i++) ear.push(say(0.5)); // four seconds at once
  assert.ok(ear.size / 48 < 600);
});
