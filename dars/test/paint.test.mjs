import test from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, forPhones, screensOf } from '../src/state.js';
import { LEVELS, MAX_PICTURES, OWN, PAINT_SCREENS, RIGHT, makeStep, newsStep, tidy } from '../src/paint/state.js';
import { CLIPS, INKS, NUMBER, READY, SEEDS, WORDS, copyOrder, orderOf, wishOf } from '../src/paint/words.js';
import { add, code, decode } from '../src/paint/ink.js';
import { SIZE, cover, drawing, paint, snow } from '../src/paint/mind.js';
import { paintBeat, PAINT_NOTES } from '../src/paint/script.js';
import { paintPanel } from '../src/paint/panel.js';
import { paintControls, paintCopies } from '../src/paint/teach.js';

const play = (s, ...actions) => actions.reduce(reduce, s);
const start = (screen = 'snow', ai = false) => play(initial(), { type: 'lesson', id: 'paint' }, { type: 'p.ai', on: ai }, { type: 'go', s: PAINT_SCREENS.indexOf(screen) });
const p = (type, rest = {}) => ({ type: `p.${type}`, ...rest });
const words = [p('bd', { text: 'یه لاک‌پشت' }), p('ad', { text: 'چرخ' }), p('nm', { text: 'توربو!' })];
const drawn = [...words, p('pen', { i: 2 }), p('ink', { d: 'AABBCC', n: true }), p('ok')];

test('the green button leads from the first word to the duel, every moment has words and room', () => {
  for (const ai of [false, true]) {
    let s = start('snow', ai);
    const seen = new Set();
    for (let i = 0; s.lesson === 'paint'; i++) {
      assert.ok(i < 70, `stuck at ${PAINT_SCREENS[s.s]}`);
      seen.add(PAINT_SCREENS[s.s]);
      const beat = paintBeat(s);
      assert.ok(beat.title && beat.say.length);
      for (const role of ['phone', 'show']) {
        const html = paintPanel(s, null, role);
        assert.ok(html.length > 60 && !/undefined|null|NaN/.test(html + paintControls(s) + JSON.stringify(beat)), html);
      }
      assert.ok(JSON.stringify(forPhones(s)).length < 3950);
      if (s.p.busy !== null) { // the big painter answers
        s = play(s, p('pic', { i: s.p.busy, id: `abc12${s.p.busy}` }));
        continue;
      }
      assert.ok(beat.next, `no button at ${beat.title}`);
      const next = reduce(s, beat.next.action);
      assert.notEqual(next, s, `nothing happens at ${beat.title}`);
      s = next;
    }
    assert.equal(seen.size, PAINT_SCREENS.length);
    assert.equal(s.lesson, 'agent');
  }
  assert.equal(PAINT_NOTES.length, PAINT_SCREENS.length);
});

test('a secret drawing goes under the snow and comes out again', () => {
  let s = play(start(), p('ink', { d: 'AABB', n: true }), p('ink', { d: 'CC', n: false }), p('ink', { d: 'DDEE', n: true }));
  assert.deepEqual(s.p.sk, ['0AABBCC', '0DDEE']);
  s = play(s, p('undo'));
  assert.equal(s.p.sk.length, 1);
  assert.ok(!/بستنی|دوچرخه/.test(paintPanel(s, null, 'show')));
  s = play(s, p('hide'), p('ink', { d: 'AA', n: true }));
  assert.equal(s.p.sk.length, 1, 'no drawing under the snow');
  for (let i = 0; i < 9; i++) s = play(s, p('wipe'));
  assert.equal(s.p.lv, LEVELS.length - 1);
  s = play(s, p('ready'));
  assert.deepEqual([s.p.sd, s.p.lv, s.p.sk.length], [0, 0, 0]);
  assert.deepEqual(play(s, { type: 'go', s: 1 }).p.sk, [], 'the secret does not travel on');
});

test('ink: short text, limits, nothing foreign', () => {
  assert.deepEqual(decode(code([63, 0]) + code([5, 61])), [[63, 0], [5, 61]]);
  assert.equal(add([], 0, 'AAB', true, 900).length, 0);
  assert.equal(add([], 0, '<b>"', true, 900).length, 0);
  let s = play(start('make'), ...words);
  for (let i = 0; i < 400; i++) s = play(s, p('ink', { d: 'AABBCCDD', n: i % 3 === 0 }));
  assert.ok(s.p.ink.join('').length < 1900 && s.p.ink.length <= 60);
  s = play(s, { type: 'score', i: 0, d: 1 });
  assert.ok(Buffer.byteLength(JSON.stringify({ k: 'state', v: 999999999, ver: 1790000000, state: forPhones({ ...s, notice: 'م'.repeat(90) }) })) < 3950, 'fits into one message');
});

test('his creature: words, drawing, the big painter with its small daily share', () => {
  let s = play(start('make', true), ...words);
  assert.deepEqual([s.p.bd, s.p.ad, s.p.nm, makeStep(s.p)], ['لاک‌پشت', 'چرخ', 'توربو', 'ink']);
  s = play(s, p('pen', { i: 2 }), p('ink', { d: 'AABBCC', n: true }), p('ok'));
  assert.equal(s.p.ink[0][0], '2');
  s = play(s, p('paint'));
  assert.deepEqual([s.p.busy, s.p.made], [0, 1]);
  assert.equal(play(s, p('paint')).p.no, s.p.no, 'one order at a time');
  s = play(s, p('pic', { i: 0, id: 'abc123' }));
  assert.deepEqual([s.p.busy, s.p.pic], [null, 'abc123']);
  s = play(s, p('wish', { text: 'کلاه' }), p('fail', { why: 'budget' }));
  assert.deepEqual([s.p.busy, s.p.fail, s.p.pic], [null, 'budget', 'abc123']);
  s = play(s, p('own'));
  assert.equal(s.p.pic, OWN);
  for (let i = 0; i < 6; i++) s = play(s, p('paint'), p('pic', { i: 0, id: 'abc124' }));
  assert.equal(s.p.made, MAX_PICTURES);
  assert.equal(play(start('make'), ...drawn, p('paint')).p.pic, OWN, 'without the painter a blurred photo');
  assert.equal(play(start('make'), ...words, p('ok')).p.ink, READY.ink);
  for (let i = 0; i < 9; i++) s = play(s, p('back'));
  assert.equal(makeStep(s.p), 'bd');
});

test('the news: place, deed, photo; a file of the teacher lands in the right place', () => {
  let s = play(start('make', true), ...drawn, p('own'), { type: 'go', s: 3 }, p('pl', { text: 'توی یخچال' }), p('dd', { text: 'داشت می‌خوابید.' }));
  assert.deepEqual([s.p.pl, s.p.dd], ['یخچال', 'می‌خوابید']);
  s = play(s, p('paint'));
  assert.equal(s.p.busy, 1);
  const before = s.p.no;
  s = play(s, p('pic', { id: 'mine12' }));
  assert.deepEqual([s.p.np, s.p.busy], ['mine12', null]);
  assert.ok(s.p.no > before, 'the late picture of the painter is not wanted any more');
  assert.equal(newsStep(s.p), 'page');
  // without a creature everything works too
  const bare = play(start('news', true), p('pl'), p('dd'), p('paint'), p('pic', { i: 1, id: 'abc125' }));
  assert.equal(bare.p.np, 'abc125');
  // it survives a visit elsewhere, but not a new beginning
  const back = play(s, { type: 'lesson', id: 'duel' }, { type: 'lesson', id: 'paint' });
  assert.deepEqual([back.p.nm, back.p.np, back.turn], ['توربو', 'mine12', true]);
  assert.equal(play(s, { type: 'reset' }).p.nm, '');
});

test('true or not, and the stamp', () => {
  let s = start('check');
  for (const [i, v] of RIGHT.entries()) {
    assert.ok(!paintPanel(s, null, 'show').includes(CLIPS[i].src));
    s = play(s, p('src'));
    assert.ok(paintPanel(s, null, 'show').includes(CLIPS[i].src));
    s = play(s, p('vote', { v }), p('vote', { v: !v }), p('next'));
  }
  assert.deepEqual([s.p.hits, s.p.end], [3, true]);
  s = play(s, { type: 'go', s: 5 });
  assert.ok(!/data-news/.test(paintPanel(s, null, 'phone')));
  s = play(s, p('stamp'));
  assert.match(paintPanel(s, null, 'phone'), /data-news/);
});

test('texts are cleaned, orders say what matters', () => {
  assert.equal(tidy('<script>"x"</script>', 'ad').match(/[<>"]/), null);
  assert.ok([...tidy('ا'.repeat(99), 'dd')].length <= 26);
  const x = { bd: 'خر', ad: 'بال', pl: 'کوچه', dd: 'می‌پرید', wish: 'کلاه' };
  assert.match(wishOf(x, 1), /خر.*بال.*کلاه.*کوچه.*می‌پرید/);
  assert.match(orderOf(0, 'A donkey.', 'drawing'), /child's drawing.*A donkey.*no text/);
  assert.match(orderOf(1, 'A donkey.', 'photo'), /exactly the same/);
  assert.doesNotMatch(copyOrder(x, 0), /reference/);
  assert.equal(paintCopies(play(start('make'), ...drawn)).length, 1);
});

test('the small painter really paints, and the same on every device', () => {
  assert.equal(WORDS.length, SEEDS.length);
  assert.equal(WORDS.length, NUMBER.length);
  assert.equal(INKS.length, 6);
  assert.deepEqual(snow(3).slice(0, 4), snow(3).slice(0, 4));
  const ink = (x) => x.reduce((n, v) => n + (v > 0), 0) / (SIZE * SIZE);
  for (const w of [0, 3]) {
    const a = paint([NUMBER[w]], SEEDS[w][0], 16);
    assert.ok(ink(a) > 0.03 && ink(a) < 0.5);
    assert.deepEqual(a, paint([NUMBER[w]], SEEDS[w][0], 16));
  }
  assert.ok(ink(cover(drawing(7), 860, 1)) > 0.2);
});
