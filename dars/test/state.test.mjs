import test from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, question, yearsFor, SCREENS, PART_IDS, RIDDLE_ORDER, MAX_TEXT } from '../src/state.js';
import { PARTS, NOTES } from '../src/content.js';

const run = (...actions) => actions.reduce(reduce, initial());
const go = (name) => ({ type: 'go', s: SCREENS.indexOf(name) });

test('every part has a number, a riddle and a turn', () => {
  assert.deepEqual([...RIDDLE_ORDER].sort(), [...PART_IDS].sort());
  assert.deepEqual(PART_IDS.map((id) => PARTS[id].n).sort(), [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(NOTES.length, SCREENS.length);
});

test('a wrong answer keeps the riddle, the right one names the part', () => {
  let s = run(go('parts'), { type: 'pick', id: 'gpu' });
  assert.equal(s.riddle, 'ram');
  assert.equal(s.miss.id, 'gpu');
  s = reduce(s, { type: 'pick', id: 'ram' });
  assert.equal(s.sel, 'ram');
  assert.deepEqual(s.known, ['ram']);
  assert.equal(reduce(s, { type: 'back' }).riddle, 'gpu');
});

test('all seven riddles can be solved', () => {
  let s = run(go('parts'));
  while (s.riddle) s = [{ type: 'pick', id: s.riddle }, { type: 'back' }].reduce(reduce, s);
  assert.equal(s.known.length, 7);
});

test('without power the RAM forgets and the SSD does not', () => {
  const lost = run(go('power'), { type: 'cut' }, { type: 'on' });
  assert.equal(lost.text, '');
  const kept = run(go('power'), { type: 'save' }, { type: 'cut' });
  assert.equal(kept.text, '');
  assert.equal(kept.disk, 'یاسین');
  assert.equal(reduce(kept, { type: 'key', ch: 'ا' }), kept, 'no typing without power');
  assert.equal(reduce(kept, { type: 'on' }).text, 'یاسین');
});

test('typing stops at the size of the stick', () => {
  const s = run(go('trip'), ...Array(20).fill({ type: 'key', ch: 'ب' }));
  assert.equal([...s.text].length, MAX_TEXT);
});

test('sums are the same everywhere and have exactly one right answer', () => {
  for (let seed = 1; seed < 400; seed += 7)
    for (let i = 0; i < 12; i++) {
      const q = question(seed, i);
      assert.deepEqual(q, question(seed, i));
      assert.equal(q.choices.filter((c) => c === q.a + q.b).length, 1);
      assert.equal(new Set(q.choices).size, 3);
    }
});

test('an answer counts once, and none after the end', () => {
  let s = run(go('race'), { type: 'raceStart', seed: 9, rate: 1e9 });
  const c = question(9, 0).choices.indexOf(question(9, 0).sum);
  s = reduce(s, { type: 'answer', i: 0, c });
  assert.equal(s.race.ok, 1);
  assert.equal(reduce(s, { type: 'answer', i: 0, c }), s);
  s = reduce(s, { type: 'raceEnd', id: 1 });
  assert.equal(reduce(s, { type: 'answer', i: 1, c: 0 }), s);
});

test('the years are honest', () => {
  // 1e9 sums a second for 20 s, one sum every 4 s by head
  assert.equal(Math.round(yearsFor(1e9, 5)), 2535);
});

test('nonsense changes nothing', () => {
  const s = initial();
  for (const a of [null, {}, { type: 'x' }, { type: 'pick', id: 'x' }, { type: 'key' }, { type: 'answer' }]) assert.equal(reduce(s, a), s);
});
