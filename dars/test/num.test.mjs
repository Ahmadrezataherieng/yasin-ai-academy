import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, forPhones, GUEST_ACTIONS } from '../src/state.js';
import { NUM_SCREENS, CHOICES, MARKS, NUM_GUEST, SHELF, caught, fakeOf, glow, metres, toNumber, ways } from '../src/num/state.js';
import { numBeat, NUM_NOTES } from '../src/num/script.js';
import { coachOf } from '../src/panel/coach/index.js';
import { numPanel, height } from '../src/num/panel.js';
import { numControls } from '../src/num/teach.js';

const start = () => reduce(initial(), { type: 'lesson', id: 'num' });
const play = (s, ...actions) => actions.reduce(reduce, s);
const n = (type, rest = {}) => ({ type: `n.${type}`, ...rest });
const go = (name) => ({ type: 'go', s: NUM_SCREENS.indexOf(name) });

function check(s) {
  const beat = numBeat(s);
  assert.ok(beat.title && beat.say.length);
  for (const text of [...Object.values(coachOf(s, NUM_SCREENS[s.s], beat)).filter((x) => x !== undefined), numPanel(s), numControls(s), beat.title, ...beat.say, ...(beat.hear ?? []).flat(), beat.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN|\[object|null/.test(text), text);
  assert.ok(JSON.stringify({ k: 'state', v: 999999999, ver: 1799999999, state: forPhones(s) }).length < 3950);
  return beat;
}

test('the green button leads through the whole lesson, without a dead end', () => {
  let s = start();
  assert.ok(s.turn, 'his phone may press from the start');
  const screens = new Set();
  let beat;
  for (let i = 0; i < 120; i++) {
    screens.add(s.s);
    beat = check(s);
    if (!beat.next || beat.next.action.type === 'lesson') break;
    const before = s;
    s = reduce(s, beat.next.action);
    assert.notEqual(s, before, `${beat.title}: the button does nothing`);
  }
  assert.equal(screens.size, NUM_SCREENS.length);
  assert.equal(NUM_NOTES.length, NUM_SCREENS.length);
  assert.ok(beat.next.action.id === 'ai' && s.n.id !== null, 'it ends with his card and leads on');
});

test('every button that is shown does something', () => {
  const seen = new Set();
  const todo = NUM_SCREENS.map((x) => play(start(), go(x)));
  while (todo.length && seen.size < 3000) {
    const s = todo.pop();
    const key = JSON.stringify([s.s, s.n]);
    if (seen.has(key)) continue;
    seen.add(key);
    check(s);
    for (const [, json] of (numPanel(s) + numControls(s)).matchAll(/data-act='([^']+)'/g)) {
      const a = JSON.parse(json.replaceAll('&quot;', '"'));
      const next = reduce(s, a);
      const same = a.type === 'n.try' || a.type === 'n.paint' || a.type === 'n.flat' || a.type === 'n.all' || a.type === 'n.minus' || a.type === 'n.plus';
      assert.ok(same || next !== s, `${NUM_SCREENS[s.s]}: ${json}`);
      if (next.s === s.s && !['n.dice'].includes(a.type) && next.n.no < 3) todo.push(next);
    }
  }
  assert.ok(seen.size > 100);
});

test('only the double leaves no hole and nothing twice', () => {
  for (const [k, row] of CHOICES.entries()) {
    const have = [1, 2, 4].slice(0, k + 1);
    assert.deepEqual(row.filter((x) => ways([...have, x]).every((w) => w === 1)), [2 << k]);
  }
  const s = play(start(), n('ask'), n('try', { v: 3 }), n('keep'));
  assert.deepEqual(s.n.w, [1], 'a wrong lamp does not stay');
});

test('a byte runs over to zero', () => {
  const s = play(start(), go('byte'), n('all'));
  assert.equal(s.n.v, 255);
  const over = reduce(s, n('plus'));
  assert.deepEqual([over.n.v, over.n.boom], [0, true]);
  assert.equal(reduce(over, n('flip', { i: 0 })).n.boom, false);
});

test('paper: the marks are where they belong', () => {
  const real = { 7: [0.01, 0.02], 10: [0.08, 0.15], 14: [1.4, 1.9], 20: [80, 120], 23: [828, 900], 27: [12000, 15000], 30: [100000, 120000], 42: [405500000, 450000000] };
  for (const [h] of MARKS) assert.ok(metres(h) >= real[h][0] && metres(h) <= real[h][1], String(h));
  assert.match(height(3), /میلی‌متر/);
  assert.match(height(42), /کیلومتر/);
});

test('the fake phone, numbers as he types them, his colour', () => {
  for (const g of [0, 1]) assert.equal(SHELF[g].filter((x) => x & (x - 1)).length, 1);
  const s = play(start(), go('phone'), n('pick', { i: 0 }));
  assert.ok(!caught(s.n));
  assert.ok(caught(reduce(s, n('pick', { i: fakeOf(0) })).n));
  assert.deepEqual(['۲۰۲', ' 7 ', '٣', '', 'سه', '-1', '1.5'].map(toNumber), [202, 7, 3, null, null, null, null]);
  const card = play(start(), go('color'), n('flip', { i: 23 }), go('badge'), n('id', { text: '300' }));
  assert.deepEqual([card.n.id, card.n.no], [null, 1]);
  assert.equal(card.n.rgb[2], 128, 'the colour comes along');
  assert.equal(play(card, n('id', { text: '۲۵۵' })).n.id, 255);
  assert.deepEqual(glow([0, 0, 0]), [255, 190, 90]);
  assert.ok(NUM_GUEST.every((x) => GUEST_ACTIONS.has(x)));
});
