import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, screensOf, scoreOf, forPhones, GUEST_ACTIONS } from '../src/state.js';
import { DUEL_SCREENS, LAMPS, MAX_Q, keepDuel, readQuiz, quizCode, taskOf, winner } from '../src/duel/state.js';
import { SETS, CARDS, IDEAS, WORDS } from '../src/duel/questions.js';
import { duelBeat, DUEL_NOTES } from '../src/duel/script.js';
import { duelPanel } from '../src/duel/panel.js';
import { duelControls } from '../src/duel/teach.js';

const start = () => reduce(initial(), { type: 'lesson', id: 'duel' });
const play = (s, ...actions) => actions.reduce(reduce, s);
const d = (type, rest = {}) => ({ type: `d.${type}`, ...rest });
const go = (name) => ({ type: 'go', s: DUEL_SCREENS.indexOf(name) });
const ways = (x) => (x.kind === 'lamps' ? LAMPS.flatMap((v, i) => (x.v & v ? [i] : [])) : x.kind === 'pick' ? x.ok : x.seq);
const solve = (s, w) => ways(taskOf(s.d, s.s)).reduce((a, i) => reduce(a, d('tap', { w, i })), s);

function check(s) {
  const beat = duelBeat(s);
  assert.ok(beat.title && beat.say.length);
  for (const text of [...['phone', 'show', 'solo'].map((r) => duelPanel(s, r)), duelControls(s), beat.title, ...beat.say, ...(beat.hear ?? []).flat(), beat.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN|null<|\[object/.test(text), text);
  assert.ok(new TextEncoder().encode(JSON.stringify({ k: 'state', v: 123456789, state: forPhones(s) })).length < 3950);
  return beat;
}

test('every task can be solved and has words', () => {
  for (const x of Object.values(SETS).flat()) {
    assert.ok(x.q && x.p && x.j, x.q);
    if (x.kind === 'lamps') assert.ok(x.v > 0 && x.v < 32);
    else if (x.kind === 'pick') assert.ok(x.ok.length < x.a.length && x.ok.every((i) => x.a[i]), x.q);
    else assert.deepEqual([...x.seq].sort(), x.a.map((_, i) => i));
    if (x.a) assert.ok(x.a.length <= 6);
  }
  assert.equal(CARDS.length, 6);
  for (const c of CARDS) assert.ok(c.t && c.q && c.gold && c.ask && c.lie && c.fix);
  assert.ok(WORDS.length && IDEAS.every((x) => x.t && x.w && [...x.t].length <= 60));
  assert.ok(IDEAS.filter((x) => x.ok).length >= 3 && IDEAS.filter((x) => !x.ok).length >= 3);
});

test('the whole duel from the first word to the splash', () => {
  let s = play(start(), d('pool', { i: 1 }));
  for (const name of ['comp', 'ai']) {
    s = reduce(s, check(s).next.action);
    assert.equal(s.s, DUEL_SCREENS.indexOf(name));
    for (let n = 0; n < 5; n++) {
      assert.equal(s.d.r[s.s].n, n);
      s = reduce(s, check(s).next.action); // now!
      check(s);
      s = solve(s, 0);
      assert.ok(s.d.r[s.s].open);
      if (n < 4) s = reduce(s, check(s).next.action);
    }
  }
  assert.deepEqual(s.d.pts, [20, 0]);
  s = reduce(s, check(s).next.action);
  for (let n = 0; n < MAX_Q; n++) {
    s = reduce(s, d('idea')), check(s);
    s = reduce(s, d('truth', { ok: true })), check(s);
    s = reduce(s, d('guess', { ok: true })), check(s);
  }
  assert.equal(reduce(s, d('idea')), s);
  s = reduce(s, check(s).next.action); // the creativity round
  check(s);
  s = play(s, d('dream', { w: 0, text: 'الف' }), d('dream', { text: 'ب' })), check(s);
  s = play(s, d('judge', { w: 0, i: 3 }), d('judge', { w: 1, i: 1 }));
  s = reduce(s, check(s).next.action);
  for (let n = 0; n < 4; n++) for (let k = 0; k < 3; k++) s = reduce(s, check(s).next.action);
  s = reduce(s, check(s).next.action);
  assert.equal(s.s, DUEL_SCREENS.indexOf('cert'));
  s = reduce(s, check(s).next.action);
  check(s);
  assert.equal(winner(s.d), 0);
  assert.equal(screensOf(s).length, DUEL_NOTES.length);
});

test('a race: his brother waits, a wrong tap waits, the second one still gets a point', () => {
  let s = play(start(), go('comp'));
  assert.equal(play(s, d('tap', { w: 0, i: 1 })), s, 'nothing before the signal');
  s = play(s, d('start'));
  assert.equal(solve(s, 1), s, 'his brother has to wait');
  s = solve(play(s, d('warm', { w: 1 })), 1);
  assert.deepEqual([s.d.pts, s.d.r[1].open], [[0, 2], false]);
  s = solve(s, 0);
  assert.deepEqual([s.d.pts, s.d.r[1].open], [[1, 2], true]);
  s = play(s, d('next'), d('start'), d('tap', { w: 0, i: 0 })); // telegram is not hardware
  assert.equal(s.d.cold[0], 2);
  assert.equal(solve(s, 0), s);
  s = solve(play(s, d('warm', { w: 0 })), 0);
  assert.deepEqual(s.d.pts, [3, 2]);
  s = play(s, d('next'), d('start'), go('ai'), go('comp'));
  assert.equal(s.d.r[1].on, false, 'leaving starts the task again');
  assert.equal(s.d.r[1].n, 2);
});

test('his own quiz: the answer is a secret until his brother has guessed', () => {
  let s = play(start(), go('trap'), d('write', { text: '  ربات‌ها <b>  خواب ' }));
  assert.ok(!duelPanel(s, 'show').includes('d.truth'));
  assert.ok(!duelPanel(s, 'phone').includes('<b>  '));
  const [a, b] = [true, false].map((ok) => reduce(s, d('truth', { ok })));
  for (const look of [(x) => duelPanel(x, 'show'), (x) => duelPanel(x, 'phone'), duelControls, (x) => JSON.stringify(duelBeat(x))]) assert.equal(look(a), look(b));
  assert.deepEqual(reduce(a, d('guess', { ok: false })).d.pts, [2, 0]);
  assert.deepEqual(reduce(a, d('guess', { ok: true })).d.pts, [0, 1]);
  assert.ok(!GUEST_ACTIONS.has('d.guess') && !GUEST_ACTIONS.has('d.start') && !GUEST_ACTIONS.has('d.warm') && GUEST_ACTIONS.has('d.truth'));
});

test('the link holds the whole quiz', () => {
  const quiz = { name: 'یاسین', q: [{ t: 'یک <b>', ok: true }, { t: 'دو', ok: false }, { t: '+سه', ok: true }] };
  assert.deepEqual(readQuiz(quizCode(quiz)), quiz);
  const long = { name: 'یاسین', q: Array(MAX_Q).fill({ t: 'ش'.repeat(60), ok: true }) };
  assert.deepEqual(readQuiz(quizCode(long)), long);
  for (const bad of ['', null, '1.', '2.abcdefghijk', '1.!!!!', quizCode({ name: 'a', q: [] }), `${quizCode(quiz)}é`]) assert.equal(readQuiz(bad), null);
  // a link that is out there must keep working
  assert.deepEqual(readQuiz('1.2LPYp9ix2KcKKzEgKyAxID0gMgot2KjZhNmI'), { name: 'سارا', q: [{ t: '1 + 1 = 2', ok: true }, { t: 'بلو', ok: false }] });
});

test('cards: stars can be changed, his brother makes a mistake on purpose', () => {
  let s = play(start(), go('oral'), d('card', { i: 2, w: 0 }), d('star', { i: 3 }), d('star', { i: 1 }));
  assert.deepEqual(s.d.pts, [1, 0]);
  s = play(s, d('back'), d('card', { i: 0, w: 1 }));
  assert.ok(duelPanel(s, 'phone').includes(CARDS[0].lie) && !duelPanel(s, 'phone').includes(CARDS[0].fix));
  assert.deepEqual(play(s, d('star', { i: 0 })).d.pts, [1, 2]);
  assert.deepEqual(play(s, d('star', { i: 0 }), d('star', { i: 3 })).d.pts, [3, 0]);
  check(play(s, d('star', { i: 0 })));
});

test('the judge, an old duel in the browser, and starting again', () => {
  const s = play(start(), { type: 'score', i: 0, d: 1 });
  assert.deepEqual(scoreOf(s), [1, 0]);
  assert.deepEqual(keepDuel({ go: true, r: [{ n: 0 }], pts: [5, 5] }).pts, [0, 0]);
  assert.deepEqual(keepDuel(s.d), s.d);
  assert.deepEqual(play(s, go('cert'), d('again')).s, 0);
  for (const bad of [d('tap', { w: 5, i: 0 }), d('tap', { w: 0, i: 99 }), d('pool', { i: 9 }), d('card', { i: 77 }), d('truth', { ok: 1 }), d('x')]) for (const name of DUEL_SCREENS) {
    const t = play(s, go(name), d('start'));
    assert.equal(reduce(t, bad), t);
  }
});
