import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, screensOf, scoreOf, GUEST_ACTIONS } from '../src/state.js';
import { DUEL_SCREENS, winner } from '../src/duel/state.js';
import { SETS, CARDS } from '../src/duel/questions.js';
import { duelBeat, DUEL_NOTES } from '../src/duel/script.js';
import { duelPanel } from '../src/duel/panel.js';
import { duelControls } from '../src/duel/teach.js';

const start = () => reduce(initial(), { type: 'lesson', id: 'duel' });
const play = (s, ...actions) => actions.reduce(reduce, s);
const d = (type, rest = {}) => ({ type: `d.${type}`, ...rest });
const go = (name) => ({ type: 'go', s: DUEL_SCREENS.indexOf(name) });

function check(s) {
  const beat = duelBeat(s);
  assert.ok(beat.title && beat.say.length);
  for (const text of [...['phone', 'show', 'solo'].map((r) => duelPanel(s, r)), duelControls(s), beat.title, ...beat.say, ...(beat.hear ?? []).flat(), beat.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN|null<|\[object/.test(text), text);
  return beat;
}
const small = (s) => assert.ok(new TextEncoder().encode(JSON.stringify({ k: 'state', v: 123456789, state: s })).length < 3950);

test('questions are complete and the good answer is not always in the same place', () => {
  for (const x of SETS.flat()) assert.ok(x.q && x.p && x.j && x.a.length >= 2 && x.a[x.r] && new Set(x.a).size === x.a.length, x.q);
  for (const set of SETS.slice(1)) for (const i of [0, 1, 2]) assert.ok(set.filter((x) => x.r === i).length >= 2);
  assert.equal(CARDS.length, 9);
  for (const c of CARDS) assert.ok(c.t && c.q && c.gold && c.ask);
});

test('the green button leads through the whole duel, with everybody answering', () => {
  let s = start();
  assert.ok(s.turn, 'the phone may press from the start');
  const screens = new Set();
  let i = 0;
  for (; i < 200; i++) {
    screens.add(s.s);
    const r = s.d.r[s.s];
    if (r && !r.open && (s.s || s.d.go)) {
      const x = SETS[s.s][r.n];
      s = play(s, d('lock', { w: 0, v: x.r }));
      check(s);
      s = play(s, d('lock', { w: 1, v: (x.r + 1) % x.a.length }));
    }
    const beat = check(s);
    small(s);
    if (!beat.next) break;
    const next = reduce(s, beat.next.action);
    assert.notEqual(next, s, `stuck at «${beat.title}»`);
    s = next;
  }
  assert.ok(s.d.won && screens.size === 5 && DUEL_NOTES.length === 5);
  assert.deepEqual(s.d.pts, [SETS[1].length + SETS[2].length + 9, 9]);
  assert.equal(winner(s.d), 0);
  assert.deepEqual(s.score, [0, 0], 'points of the lessons stay apart');
});

test('nobody sees the other answer before both are shown', () => {
  const x = SETS[1][0];
  const s = play(start(), go('comp'), d('lock', { w: 1, v: 0 }));
  const other = play(start(), go('comp'), d('lock', { w: 1, v: 2 }));
  assert.equal(duelPanel(s, 'phone'), duelPanel(other, 'phone'));
  assert.equal(duelControls(s), duelControls(other));
  const mine = play(start(), go('comp'), d('lock', { w: 0, v: 0 }));
  assert.ok(!duelPanel(mine, 'show').includes('منتظر') && !duelControls(mine).includes(`قفل کرد ${x.a[0]}`));
});

test('double points once, taking back, judge, going back and forth', () => {
  let s = play(start(), go('comp'));
  const right = (n) => SETS[1][n].r;
  s = play(s, d('dbl', { w: 0 }), d('lock', { w: 0, v: right(0) }));
  assert.equal(reduce(s, d('lock', { w: 0, v: 0 })), s, 'locked is locked');
  s = play(s, d('free', { w: 0 }), d('lock', { w: 0, v: right(0) }), d('lock', { w: 1, v: right(0) }), d('open'));
  check(s);
  assert.deepEqual(s.d.pts, [2, 1]);
  assert.equal(reduce(s, d('open')), s, 'points only once');
  s = play(s, d('next'));
  assert.equal(reduce(s, d('dbl', { w: 0 })), s, 'only one double');
  s = play(s, go('oral'), go('comp'));
  assert.equal(s.d.r[1].n, 1);
  assert.deepEqual(s.d.pts, [2, 1]);
  s = play(s, { type: 'score', i: 1, d: 1 }, { type: 'score', i: 1, d: 1 });
  assert.deepEqual(scoreOf(s), [2, 3]);
  assert.deepEqual(s.score, [0, 0]);
  s = play(s, d('again'));
  assert.deepEqual([s.s, s.d.pts, s.d.go], [0, [0, 0], false]);
});

test('cards: in turn, stars can be changed, all nine work', () => {
  let s = play(start(), go('oral'));
  assert.equal(reduce(s, d('card', { i: 2, w: 1 })), s, 'Yasin begins');
  s = play(s, d('card', { i: 2, w: 0 }), d('star', { i: 1 }), d('star', { i: 3 }));
  assert.deepEqual(s.d.pts, [3, 0]);
  s = play(s, d('back'));
  assert.equal(reduce(s, d('card', { i: 2 })), s, 'a card only once');
  assert.equal(reduce(s, d('card', { i: 1, w: 0 })), s, 'now his brother');
  for (const i of [0, 1, 3, 4, 5, 6, 7, 8]) {
    check((s = play(s, d('card', { i }))));
    check((s = play(s, d('star', { i: 0 }))));
    check((s = play(s, d('back'))));
  }
  small(s);
  for (const pts of [[2, 2], [1, 4]]) check({ ...play(s, go('cert'), d('win')), d: { ...s.d, won: true, pts } });
  for (const bad of [d('card', { i: 9 }), d('star', { i: 2 }), d('lock', { w: 0, v: 0 }), d('what'), d('win')]) assert.equal(reduce(s, bad), s);
  assert.ok(GUEST_ACTIONS.has('d.lock') && !GUEST_ACTIONS.has('d.open') && !GUEST_ACTIONS.has('d.star') && screensOf(s).length === 5);
});
