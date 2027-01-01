import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location ??= { protocol: 'file:' };
const { initial, reduce, forPhones, screensOf, GUEST_ACTIONS } = await import('../src/state.js');
const { PC_SCREENS, PARTS, missing } = await import('../src/pc/state.js');
const { HEROES, GOODS, BADS, pack, unpack, isPicture } = await import('../src/pc/sprites.js');
const { Game, RULES, ALL, newGame, readSnap, giftCode, readGift, giftLink } = await import('../src/pc/game.js');
const { pcPanel } = await import('../src/pc/panel.js');
const { pcControls } = await import('../src/pc/teach.js');
const { coachOf } = await import('../src/panel/coach/index.js');
const { pcBeat, PC_NOTES } = await import('../src/pc/script.js');

const c = (type, rest) => ({ type: `c.${type}`, ...rest });
const go = (name) => ({ type: 'go', s: PC_SCREENS.indexOf(name) });
const play = (s, ...list) => list.reduce(reduce, s);
function check(s, flags = { greeted: true }) {
  const b = pcBeat(s, flags);
  for (const text of [...Object.values(coachOf(s, screensOf(s)[s.s], b)).filter((x) => x !== undefined), pcPanel(s, { cooked: false }), pcPanel(s, { cooked: true }), pcControls(s, {}), b.title, ...b.say, ...(b.hear ?? []).flat(), b.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN|null<|\[object/.test(text), text);
  const bytes = JSON.stringify({ k: 'state', v: 123456789, ver: 1798759761, state: forPhones(s) }).length;
  assert.ok(bytes < 3950, String(bytes));
  return b;
}

test('pictures are 16 x 16 and survive packing', () => {
  for (const [name, art] of [...HEROES, ...GOODS, ...BADS]) {
    assert.ok(isPicture(art), name);
    assert.equal(unpack(art).length, 256);
    assert.equal(pack(unpack(art)), art);
  }
  assert.equal(PC_NOTES.length, PC_SCREENS.length);
});

test('every missing part has its own trouble, in any order', () => {
  let s = initial();
  for (const id of PARTS) {
    s = reduce(s, c('power'));
    assert.equal(missing(s.c), id);
    check(s);
    s = reduce(s, c('put', { id }));
    assert.equal(s.c.on, false, 'power goes off first');
    check(s);
  }
  s = reduce(s, c('power'));
  assert.equal(missing(s.c), null);
  check(s);
  assert.equal(missing(reduce(s, c('out', { id: 'ram' })).c), 'ram');
  assert.equal(reduce(s, c('out', { id: 'board' })), s, 'others sit on it');
  const early = reduce(initial(), c('put', { id: 'ram' }));
  assert.deepEqual([early.c.in, early.c.no.id], [[], 'ram']);
  check(early);
});

test('he paints dots', () => {
  let s = play(initial(), go('make'), c('hero', { i: -1 }), c('ink', { v: 3, d: [0, 17, 255, 999, 'x'] }));
  const dots = unpack(s.c.game.h);
  assert.deepEqual([dots[0], dots[17], dots[255], dots[1]], [3, 3, 3, 0]);
  assert.equal(reduce(s, c('ink', { v: 9, d: [1] })), s);
  check(s);
});

const run = (r, seconds, want = null) => {
  const g = new Game({ ...newGame(), r });
  let seed = 1;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let t = 0; t < seconds; t += 1 / 60) {
    if (want) g.want = want(g);
    g.step(1 / 60, random);
  }
  return g;
};
const good = (g) => g.things.filter((a) => !a.bad).sort((a, b) => b.y - a.y)[0]?.x ?? 0.5;
const bad = (g) => g.things.filter((a) => a.bad).sort((a, b) => b.y - a.y)[0]?.x ?? 0.5;

test('a rule that is missing is not done', () => {
  const bit = (...names) => names.reduce((r, n) => r | (1 << RULES.indexOf(n)), 0);
  assert.equal(run(0, 5, () => 0.9).x, 0.5);
  assert.equal(run(0, 5).things.length, 0);
  assert.ok(run(bit('move'), 3, () => 0.9).x > 0.85);
  assert.equal(run(bit('move', 'fall'), 20, good).score, 0);
  assert.ok(run(bit('move', 'fall', 'score'), 20, good).score > 5);
  assert.equal(run(bit('move', 'fall', 'score'), 20, bad).lives, 3);
  const never = run(bit('move', 'fall', 'score', 'hurt'), 40, bad);
  assert.ok(never.lives < 0 && !never.over, 'minus one life, and it goes on');
  assert.ok(run(ALL, 60, bad).over);
});

test('the others see the same', () => {
  const g = run(ALL, 6);
  const v = readSnap(g.snap());
  assert.equal(v.things.length, g.things.length);
  assert.ok(Math.abs(v.things[0].y - g.things[0].y) < 0.001);
  assert.equal(readSnap([1, 'x']), null);
});

test('the game travels in its link, nonsense does not', () => {
  const game = { ...newGame(), h: HEROES[2][1], g: 2, b: 1, sp: 2, r: ALL };
  for (const name of ['پیتزاخورِ بزرگ', 'a.b & "c" % #', 'x']) assert.deepEqual(readGift(giftCode(game, name)), { game, name });
  const url = new URL(giftLink({ game, name: 'توپ و گربه' }));
  assert.equal(readGift(new URLSearchParams(url.hash.slice(1)).get('bazi')).name, 'توپ و گربه');
  for (const x of [null, '', '1.abc', '1.' + 'A'.repeat(128) + '.99999.x', '2' + giftCode(game, 'x').slice(1), '1.' + 'A'.repeat(128) + '.00199.x']) assert.equal(readGift(x), null);
});

test('only the one who touched first plays, points go to the right one', () => {
  let s = play(initial(), go('gift'), c('play'), c('claim', { by: 'abc', w: 0 }));
  assert.equal(reduce(s, c('claim', { by: 'zzz', w: 1 })), s);
  check(s);
  assert.equal(reduce(s, c('done', { id: 99, score: 5 })), s);
  s = reduce(s, c('done', { id: s.c.run.id, score: 7 }));
  assert.deepEqual(s.c.best, [7, 0]);
  s = play(s, c('play'), c('claim', { by: 'zzz', w: 1 }));
  assert.equal(s.c.run.id, 2);
  s = reduce(s, c('done', { id: 2, score: 9 }));
  assert.deepEqual(s.c.best, [7, 9]);
  check(s);
});

test('without power the game is gone, unless it was saved', () => {
  let s = play(initial(), go('power'), c('cut'));
  check(s);
  s = reduce(s, c('back'));
  assert.equal(s.c.game, null);
  check(s);
  assert.ok(play(s, go('gift')).c.game, 'nobody stands there without a game');
  s = play(s, c('redo'), c('save'), c('cut'), c('back'));
  assert.ok(s.c.game && s.c.fresh);
  check(s);
});

test('the green button leads through the whole lesson', () => {
  let s = initial();
  const flags = { greeted: false, travelled: false };
  assert.notEqual(pcBeat(s, { travelled: true }).title, pcBeat(s).title);
  const seen = new Set();
  for (let i = 0; i < 90 && s.lesson === 'box'; i++) {
    const b = check(s, flags);
    seen.add(b.title);
    if (b.next?.action === null) flags.greeted = true;
    else if (!b.next) s = play(s, c('claim', { by: 'me', w: 0 }), c('done', { id: s.c.run.id, score: 4 }));
    else {
      const next = reduce(s, b.next.action);
      assert.notEqual(next, s, `button does nothing: ${b.next.label} (${b.title})`);
      s = next;
    }
  }
  assert.equal(s.lesson, 'bits');
  for (const t of ['زنده شد!', 'یه بازیِ واقعی!', 'بازیت پرید!', 'برگشت!', 'این مالِ توئه']) assert.ok(seen.has(t), t);
});

test('after the longest time machine everything still fits through the relay', () => {
  let s = play(initial(), { type: 'lesson', id: 'time' }, { type: 't.mach', text: 'ی'.repeat(200) }, { type: 't.title', text: 'ی'.repeat(200) });
  for (let i = 0; i < 5; i++) s = play(s, { type: 't.shot', i }, { type: 't.say', text: 'ی'.repeat(200) });
  s = play(s, { type: 'lesson', id: 'box' }, go('gift'), c('name', { text: 'ی'.repeat(90) }), { type: 'notice', text: 'ی'.repeat(90) });
  assert.equal(s.turn, true);
  check(s);
  assert.equal(play(s, { type: 'lesson', id: 'bits' }).turn, true); // there he builds, too
  assert.equal(play(s, { type: 'lesson', id: 'ai' }, { type: 'lesson', id: 'talk' }).turn, true);
  assert.equal(play(s, { type: 'lesson', id: 'talk' }).turn, true);
  assert.equal(forPhones(s).t, undefined);
  for (const id of ['bits', 'ai', 'talk', 'paint', 'duel', 'time']) assert.ok(forPhones(play(s, { type: 'lesson', id })).a);
});

test('nonsense changes nothing, and pages are turned by the teacher', () => {
  const s = initial();
  for (const a of [null, {}, { type: 'x' }, c('put', { id: 'x' }), c('hero', { i: 1 }), c('claim'), c('done'), c('led', { i: 9 }), c('load', { c: {} })]) assert.equal(reduce(s, a), s);
  assert.ok(!GUEST_ACTIONS.has('go') && !GUEST_ACTIONS.has('c.load') && screensOf(s).length === 5);
});

test('the judge gives points, and nonsense gives none', () => {
  let s = play(initial(), { type: 'score', i: 0, d: 1 }, { type: 'score', i: 1, d: -1 });
  assert.deepEqual(s.score, [1, 0]);
  assert.equal(reduce(s, { type: 'score', i: 5, d: 1 }), s);
  assert.equal(reduce(s, { type: 'score', i: 0, d: 50 }), s);
});
