import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, GUEST_ACTIONS } from '../src/state.js';
import { DUEL_SCREENS } from '../src/duel/state.js';
import { duelPanel } from '../src/duel/panel.js';
import { duelControls } from '../src/duel/teach.js';
import { duelBeat } from '../src/duel/script.js';
import { WILD, WILD_ROUNDS } from '../src/extra/wild.js';

const at = () => reduce(reduce(initial(), { type: 'lesson', id: 'duel' }), { type: 'go', s: DUEL_SCREENS.indexOf('wild') });
const play = (s, ...a) => a.reduce(reduce, s);

test('creativity round: secret until both wrote, stars can be changed, two rounds', () => {
  let s = play(at(), { type: 'd.dream', w: 0, text: ' راز<b> ' });
  for (const text of [duelPanel(s, 'show'), duelPanel(s, 'phone'), duelControls(s), JSON.stringify(duelBeat(s))]) assert.ok(!text.includes('راز'));
  assert.equal(play(s, { type: 'd.judge', w: 0, i: 3 }), s, 'no stars before both are there');
  assert.equal(play(s, { type: 'd.swap' }), s);
  s = play(s, { type: 'd.dream', text: 'دوم' });
  for (const role of ['show', 'phone', 'solo']) assert.ok(duelPanel(s, role).includes('راز&lt;b&gt;'));
  assert.ok(!duelPanel(s, 'phone').includes('d.judge'));
  s = play(s, { type: 'd.judge', w: 0, i: 3 }, { type: 'd.judge', w: 0, i: 2 }, { type: 'd.judge', w: 1, i: 3 });
  assert.deepEqual(s.d.pts, [2, 3]);
  s = play(s, { type: 'd.wild' });
  assert.deepEqual(s.d.m.x, ['', '']);
  assert.equal(s.d.m.n, WILD_ROUNDS - 1);
  s = play(s, { type: 'd.dream0', text: 'a' }, { type: 'd.dream1', text: 'b' }, { type: 'd.judge', w: 0, i: 1 }, { type: 'd.judge', w: 1, i: 1 });
  assert.equal(play(s, { type: 'd.wild' }), s);
  assert.ok(WILD.every((x) => x.length < 80));
  assert.ok(GUEST_ACTIONS.has('d.dream') && !GUEST_ACTIONS.has('d.judge') && !GUEST_ACTIONS.has('d.dream0'));
});

test('secret letter stage 2: bytes, and a link that keeps working', async () => {
  const { asciiCode, readAscii, bytesOf, plainAscii, nextLetter } = await import('../src/extra/ascii.js');
  assert.equal(bytesOf('Hi'), '01001000 01101001');
  assert.equal(plainAscii(' سلام Hi  🙂you! '), 'Hi you!');
  for (const x of [{ text: 'Salam dadash 10!', from: 'یاسین' }, { text: 'a', from: 'x.y' }, { text: 'W'.repeat(24), from: 'سارا' }]) assert.deepEqual(readAscii(asciiCode(x)), x);
  assert.deepEqual(readAscii('1.SGk.Sara'), { text: 'Hi', from: 'Sara' });
  for (const bad of ['', null, '1.', '2.SGk.a', '1.!!.a', asciiCode({ text: '12 !', from: 'a' }), '1.PGI-.a']) assert.equal(readAscii(bad), null);
  assert.equal(nextLetter('1 a', 0), 2);
});
