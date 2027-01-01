import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, screensOf, scoreOf, forPhones, GUEST_ACTIONS } from '../src/state.js';
import { DUEL_SCREENS, LAMPS, MAX_Q, checkOf, keepDuel, offers, readQuiz, quizCode, taskOf, winner } from '../src/duel/state.js';
import { SETS, CARDS, BANK, WORDS } from '../src/duel/questions.js';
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
  for (const x of [...BANK, ...CARDS.flatMap((c) => [c.check, c.catch])]) assert.ok((x.t ?? x.q) && new Set(x.a).size === 3 && x.a[x.ok], x.t ?? x.q);
  assert.ok(WORDS.length && BANK.length >= 3 * MAX_Q && BANK.every((x) => x.w && [...x.t].length <= 62));
  for (const list of [BANK, CARDS.map((c) => c.check), CARDS.map((c) => c.catch)]) assert.equal(new Set(list.map((x) => x.ok)).size, 3, 'the right one is not always in the same place');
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
    s = reduce(s, d('ask', { i: offers(s.d)[1] })), check(s);
    s = reduce(s, d('guess', { i: 1 })), check(s);
    if (n < MAX_Q - 1) s = reduce(s, d('on')), check(s);
  }
  assert.equal(reduce(s, d('more')), s);
  s = reduce(s, check(s).next.action); // the creativity round
  check(s);
  s = play(s, d('dream', { w: 0, text: 'الف' }), d('dream', { text: 'ب' })), check(s);
  s = play(s, d('judge', { w: 0, i: 3 }), d('judge', { w: 1, i: 1 }));
  s = reduce(s, check(s).next.action);
  for (let n = 0; n < 4; n++) {
    s = reduce(s, check(s).next.action);
    s = reduce(s, check(s).next.action), check(s);
    s = reduce(s, d('reply', { i: checkOf(s.d).ok }));
    s = reduce(s, check(s).next.action);
  }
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

test('Yasin picks a question, the app knows the answer and counts', () => {
  let s = play(start(), go('trap'));
  assert.equal(offers(s.d).length, 3);
  assert.equal(play(s, d('ask', { i: 9 })), s, 'only what is offered');
  assert.ok(!duelPanel(s, 'show').includes('d.ask') && duelPanel(s, 'phone').includes('d.ask'));
  const more = play(s, d('more'));
  assert.ok(offers(more.d).every((i) => !offers(s.d).includes(i)));
  const i = offers(s.d)[0];
  s = play(s, d('ask', { i }));
  assert.ok(duelPanel(s, 'phone').includes(BANK[i].a[BANK[i].ok]) && !duelPanel(s, 'phone').includes('d.guess'));
  for (const look of ['show', 'solo']) assert.ok(!duelPanel(s, look).includes(BANK[i].w));
  assert.ok(!JSON.stringify(duelBeat(s)).includes(BANK[i].a[BANK[i].ok]));
  assert.deepEqual(play(s, d('guess', { i: BANK[i].ok })).d.pts, [0, 1]);
  s = play(s, d('guess', { i: (BANK[i].ok + 1) % 3 }));
  assert.deepEqual(s.d.pts, [2, 0]);
  assert.ok(duelPanel(s, 'phone').includes(BANK[i].w));
  assert.ok(!offers(play(s, d('on')).d).includes(i));
  assert.ok(!GUEST_ACTIONS.has('d.guess') && !GUEST_ACTIONS.has('d.start') && !GUEST_ACTIONS.has('d.warm') && GUEST_ACTIONS.has('d.ask') && GUEST_ACTIONS.has('d.reply'));
});

test('the link holds the whole quiz', () => {
  const q = [0, 5, 9, 2, 15].map((i) => ({ i }));
  assert.deepEqual(readQuiz(quizCode({ name: 'یاسین', q })), { name: 'یاسین', q: q.map((x) => BANK[x.i]) });
  for (const bad of ['', null, '1.', '2.abcdefghijk', '1.!!!!', quizCode({ name: 'a', q: [] }), quizCode({ name: 'a', q: [{ i: 999 }] }), quizCode({ name: 'a', q: [{ i: 1 }, { i: 1 }] }), `${quizCode({ name: 'a', q })}é`]) assert.equal(readQuiz(bad), null);
  // a link that is out there must keep working
  const a = ['راسته', 'دروغه'];
  assert.deepEqual(readQuiz('1.2LPYp9ix2KcKKzEgKyAxID0gMgot2KjZhNmI'), { name: 'سارا', q: [{ t: '1 + 1 = 2', a, ok: 0, w: '' }, { t: 'بلو', a, ok: 1, w: '' }] });
});

test('cards: the answer gives the stars, his brother makes a mistake on purpose', () => {
  const card = play(start(), go('oral'), d('card', { i: 2, w: 0 }), d('told'));
  const { ok } = CARDS[2].check;
  assert.deepEqual(play(card, d('reply', { i: ok })).d.pts, [3, 0]);
  let s = play(card, d('reply', { i: (ok + 1) % 3 }));
  assert.deepEqual(s.d.pts, [1, 0]);
  assert.equal(play(s, d('reply', { i: ok })), s, 'only once');
  s = play(s, d('back'), d('card', { i: 0, w: 1 }), d('told'));
  assert.ok(duelPanel(play(s, d('back')), 'phone') && !duelPanel(s, 'phone').includes(CARDS[0].fix));
  assert.deepEqual(play(s, d('reply', { i: 2 })).d.pts, [1, 2]);
  assert.deepEqual(play(s, d('reply', { i: CARDS[0].catch.ok })).d.pts, [3, 0]);
  check(play(s, d('reply', { i: 2 })));
});

test('the judge, an old duel in the browser, and starting again', () => {
  const s = play(start(), { type: 'score', i: 0, d: 1 });
  assert.deepEqual(scoreOf(s), [1, 0]);
  assert.deepEqual(keepDuel({ go: true, r: [{ n: 0 }], pts: [5, 5] }).pts, [0, 0]);
  assert.deepEqual(keepDuel(s.d), s.d);
  assert.deepEqual(play(s, go('cert'), d('again')).s, 0);
  for (const bad of [d('tap', { w: 5, i: 0 }), d('tap', { w: 0, i: 99 }), d('pool', { i: 9 }), d('card', { i: 77 }), d('ask', { i: 99 }), d('guess', { i: 0 }), d('reply', { i: 0 }), d('x')]) for (const name of DUEL_SCREENS) {
    const t = play(s, go(name), d('start'));
    assert.equal(reduce(t, bad), t);
  }
});
