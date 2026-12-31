import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, screensOf, GUEST_ACTIONS } from '../src/state.js';
import { TALK_SCREENS, PLACES, TRUTH, ended } from '../src/talk/state.js';
import { BOOK, END, MAX_GLUE, capital, chances, followers, pieces, rules } from '../src/talk/mind.js';
import { talkBeat, TALK_NOTES } from '../src/talk/script.js';
import { talkPanel, copied, CLAIMS, ENDS, TEXTS } from '../src/talk/panel.js';
import { talkControls } from '../src/talk/teach.js';

const start = () => reduce(initial(), { type: 'lesson', id: 'talk' });
const play = (s, ...actions) => actions.reduce(reduce, s);
const w = (type, rest = {}) => ({ type: `w.${type}`, ...rest });
const go = (name) => ({ type: 'go', s: TALK_SCREENS.indexOf(name) });

function check(s) {
  const beat = talkBeat(s);
  assert.ok(beat.title && beat.say.length);
  for (const text of [talkPanel(s), talkControls(s), beat.title, ...beat.say, ...(beat.hear ?? []).flat(), beat.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN|\[object|\^/.test(text), text);
  return beat;
}

test('the green button leads through the whole lesson', () => {
  let s = start();
  const screens = new Set();
  const titles = [];
  for (let i = 0; i < 120; i++) {
    screens.add(s.s);
    const beat = check(s);
    titles.push(beat.title);
    if (!beat.next) break;
    const next = reduce(s, beat.next.action);
    if (next.lesson === 'paint') break; // the last moment leads to the next lesson
    assert.notEqual(next, s, `stuck at «${beat.title}»`);
    s = next;
  }
  assert.ok(s.w.end && screens.size === 5 && TALK_NOTES.length === 5);
  assert.ok(titles.includes('ماهی قرمز!') && titles.includes('یه جمله‌ی تازه!') && titles.includes('قاطی کرد!'), titles.join());
  assert.ok(CLAIMS.length === TRUTH.length && ENDS.length === 3);
});

test('it really counts, and his own sentence changes the counts', () => {
  const real = BOOK.filter((x) => x.some((y, i) => y === 'گربه' && x[i + 1] === 'رفت')).length;
  assert.equal(followers('گربه', [], BOOK.length)[0][1], real);
  const before = chances([], { memory: 1 }).find(([x]) => x === 'پشمک');
  assert.equal(before, undefined);
  const s = play(start(), go('read'), w('own', { text: 'پشمک رفت توی کامپیوتر!' }));
  assert.deepEqual(s.w.own, ['پشمک رفت توی کامپیوتر']);
  assert.ok(chances([], { own: s.w.own, memory: 1 }).some(([x]) => x === 'پشمک'));
  check(s);
  assert.deepEqual(play(s, go('write'), go('read')).w.own, s.w.own, 'his sentence stays in the book');
});

test('chances add up, and every story ends', () => {
  for (const mem of [1, 2, 3]) for (const heat of [0, 1, 2]) {
    let s = play(start(), go('write'), w('mem', { i: mem }), w('heat', { i: heat }));
    for (let r = 0; r < 12; r++) {
      assert.ok(Math.abs(chances(s.w.say, { memory: mem, heat }).reduce((a, [, p]) => a + p, 0) - 1) < 1e-9);
      check((s = reduce(s, w('next'))));
      check((s = reduce(s, w('run'))));
      assert.ok(ended(s.w) && s.w.say.filter((x) => x !== END).length > 0);
      s = reduce(s, w('again'));
    }
  }
  const s = play(start(), go('write'), w('mem', { i: 2 }), w('run'));
  assert.ok(!copied(s.w), 'the story in the script is a new one');
});

test('pieces: fewer and fewer, nothing is lost, every piece has a number', () => {
  for (const text of [...TEXTS, 'قسطنطنیه ۱۲']) {
    let last = Infinity;
    for (const n of [0, 1, 15, 40, MAX_GLUE]) {
      const list = pieces(text, n);
      assert.ok(list.length <= last && list.every((x) => x.id > 0));
      assert.equal(list.map((x) => x.t).join(''), text.replace(/[\s\u200c]/g, '').toLowerCase());
      last = list.length;
    }
  }
  assert.ok(pieces('یاسین', MAX_GLUE).length === 1 && rules(MAX_GLUE).every((x) => x.times > 1));
});

test('it invents what it never read, until somebody teaches it', () => {
  assert.deepEqual([capital('ایران').list[0][0], capital('ایران').known], ['تهرانه', true]);
  assert.deepEqual([capital('ماه').list[0][0], capital('ماه').known], ['تهرانه', false]);
  assert.equal(capital('اسپانیا', true).list[0][0], 'مادریده');
  for (const text of [...PLACES, 'پایتختِ لگو؟', 'Mars']) check(play(start(), go('lie'), w('ask', { text })));
  let s = play(start(), go('lie'), w('teach'), w('quiz'));
  assert.equal(reduce(s, w('quiz')), s, 'first an answer');
  for (let i = 0; i < 4; i++) check((s = play(s, w('vote', { v: false })))), (s = reduce(s, w('quiz')));
  assert.deepEqual([s.w.hits, s.w.end], [2, true]);
});

test('the name comes along; the biggest state fits through the relay; nonsense does nothing', () => {
  let s = play(initial(), { type: 'lesson', id: 'time' }, { type: 'go', s: screensOf({ lesson: 'time' }).indexOf('mind') }, { type: 't.fill' }, { type: 't.train' });
  for (let i = 0; i < 8; i++) s = play(s, { type: 't.ask', text: `${i} یه جمله‌ی خیلی خیلی دراز برای امتحان` }, { type: 't.teach', c: i % 4 });
  s = play(s, { type: 'lesson', id: 'ai' }, { type: 'a.name', text: 'پشمک‌خان' }, { type: 'lesson', id: 'talk' });
  assert.match(talkPanel(play(s, go('read'))), /پشمک/);
  assert.equal(reduce(s, { type: 'a.name', text: 'قلی' }).a.name, 'قلی');
  s = play(s, go('read'), ...[1, 2, 3].map((i) => w('own', { text: `${i} ${'یییی '.repeat(12)}` })), go('piece'), w('text', { text: 'ی'.repeat(60) }), go('lie'), w('ask', { text: 'ی'.repeat(30) }), go('write'));
  while (!ended(s.w)) s = reduce(s, w('pick', { word: chances(s.w.say, { own: s.w.own, memory: 1, heat: 1 }).filter(([x]) => x !== END)[0]?.[0] ?? END }));
  s = play(s, { type: 'notice', text: 'ی'.repeat(90) });
  const bytes = new TextEncoder().encode(JSON.stringify({ k: 'state', v: 123456789, state: s })).length;
  assert.ok(bytes < 3950, String(bytes));
  for (const bad of [w('pick', { word: 'toString' }), w('mem', { i: 9 }), w('vote', { v: true }), w('what'), w('own', { text: 'x' })]) assert.equal(reduce(s, bad), s);
  assert.ok(!GUEST_ACTIONS.has('w.quiz') && GUEST_ACTIONS.has('w.vote'));
});
