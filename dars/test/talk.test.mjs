// The lesson "the robot that talks": the model, the actions, the words, the link.
import test from 'node:test';
import assert from 'node:assert/strict';
import { initial, reduce, forPhones, GUEST_ACTIONS } from '../src/state.js';
import { TALK_SCREENS, TRAPS, full, initialTalk, missing, radioCode, readRadio, tidy, wanted } from '../src/talk/state.js';
import { GO, READY, bookOf, chances, inBook, possible, sentence, showOf, speech, whole } from '../src/talk/mind.js';
import { SENTENCES, judge, odd, oddOne, repaired } from '../src/talk/sense.js';
import { talkBeat, TALK_NOTES } from '../src/talk/script.js';
import { talkPanel } from '../src/talk/panel.js';
import { talkControls } from '../src/talk/teach.js';
import { spoken } from '../src/talk/mouth.js';

const start = () => reduce(initial(), { type: 'lesson', id: 'talk' });
const play = (s, ...actions) => actions.reduce(reduce, s);
const go = (name) => ({ type: 'go', s: TALK_SCREENS.indexOf(name) });
const mine = ['من', 'کلاس', 'گل زد', 'بابا', 'یخچال', 'خوابید', 'من', 'فضا', 'بستنی خورد', 'معلممون', 'قابلمه', 'دیکته نوشت'];
const written = () => play(start(), go('book'), ...mine.map((text) => ({ type: 'w.put', text })));

function fine(s) {
  const beat = talkBeat(s);
  for (const role of ['phone', 'show', 'solo']) for (const mouth of [null, { phase: 'on', slot: GO }, { phase: 'ask', slot: 0 }, { phase: '', error: 'نشد' }]) {
    const html = talkPanel(s, null, mouth, role);
    assert.ok(!/undefined|NaN|null/.test(html), html);
  }
  for (const text of [talkControls(s), beat.title, ...beat.say, ...(beat.hear ?? []).flat(), beat.next?.label ?? '']) assert.ok(typeof text === 'string' && !/undefined|NaN/.test(text), text);
  assert.ok(JSON.stringify({ k: 'state', v: 999999999, ver: 1999999999, state: forPhones(s) }).length < 3950);
  return beat;
}

test('the green button alone leads through the whole lesson', () => {
  let s = start();
  const seen = new Set();
  for (let i = 0; i < 80 && s.lesson === 'talk'; i++) {
    const { next } = fine(s);
    seen.add(TALK_SCREENS[s.s]);
    if (next) s = reduce(s, next.action);
    else if (s.w.film) s = play(s, { type: 'w.stop', id: s.w.film });
    else if (s.w.trap?.a === null) s = play(s, { type: 'w.vote', v: true });
    else if (TALK_SCREENS[s.s] === 'talk') s = play(s, { type: 'w.sure', v: i % 2 === 0 });
    else if (TALK_SCREENS[s.s] === 'sense') s = play(s, { type: 'w.tap', i: 1 });
    else s = play(s, { type: 'w.trap', v: i % 2 === 0 });
  }
  assert.equal(s.lesson, 'paint');
  assert.equal(seen.size, TALK_SCREENS.length);
  assert.equal(TALK_NOTES.length, TALK_SCREENS.length);
});

test('the book: every blank is cleaned, the last one can be changed', () => {
  assert.equal(tidy('توی یخچال', 1), 'یخچال');
  assert.equal(tidy('رفت تو مدرسه!', 1), 'مدرسه');
  assert.equal(tidy('و آواز خوند.', 2), 'آواز خوند');
  assert.equal(tidy('<b>x</b>', 0), 'b x /b');
  assert.equal(tidy('وحید', 0), 'وحید');
  let s = written();
  assert.ok(full(s.w));
  assert.equal(play(s, { type: 'w.put', text: 'زیادی' }), s);
  s = play(s, { type: 'w.undo' }, { type: 'w.put', text: 'رقصید' });
  assert.equal(s.w.bk[11], 'رقصید');
  fine(play(start(), go('talk'))); // nobody wrote anything: the ready sentences are there
});

test('the model counts for real and builds what nobody wrote', () => {
  const { w } = written();
  const who = chances(w, 0);
  assert.equal(who[0].n, 2); // «من» stands there twice
  assert.ok(Math.abs(who.reduce((a, x) => a + x.p, 0) - 1) < 1e-9);
  assert.deepEqual(possible(w), { all: 48, fresh: 44 });
  const all = Array.from({ length: 400 }, (_, i) => whole(w, i));
  assert.ok(all.some((x) => inBook(w, x)) && all.filter((x) => !inBook(w, x)).length > 300);
  assert.ok(Math.abs(all.filter((x) => x[0] === 0).length / 400 - 0.5) < 0.1);
  // a reward makes a sentence more likely
  let s = play(written(), go('talk'), { type: 'w.pick', i: 9 }, { type: 'w.pick', i: 4 }, { type: 'w.pick', i: 2 });
  assert.equal(sentence(s.w, s.w.say), 'معلممون رفت توی یخچال و گل زد');
  assert.equal(s.w.made, 1);
  const before = chances(s.w, 0).find((x) => x.i === 9).p;
  s = play(s, { type: 'w.sure', v: false }, { type: 'w.like' });
  assert.ok(chances(s.w, 0).find((x) => x.i === 9).p > before);
  assert.equal(play(s, { type: 'w.like' }), s);
  assert.deepEqual(showOf({ ...s.w, film: 3 })[0], [9, 4, 2]);
  for (const say of showOf({ ...s.w, film: 3 })) assert.ok(!inBook(s.w, say));
});

const everyday = ['مامان', 'بازار', 'سبزی خرید', 'بابا', 'دانشگاه', 'تحصیل کرد', 'سارا', 'مدرسه', 'درس خوند', 'عمو', 'کمد', 'لباس شو برداشت'];
const about = (...parts) => judge({ bk: [...parts, ...READY.slice(0, 9)], like: [] }, [0, 1, 2]);
const mixed = (who, where, did) => judge({ bk: ['x', 'y', 'z', who, 'y', 'z', 'x', where, 'z', 'x', 'y', did], like: [] }, [3, 7, 11]);

test('the smarter robot looks at the whole sentence', () => {
  const w = { ...initialTalk(), bk: everyday };
  const says = judge(w, [0, 4, 2]); // the sentence that started this
  assert.equal(says.kind, 'place');
  assert.equal(repaired(says), 'مامان رفت توی بازار و سبزی خرید');
  assert.deepEqual(says.bars.at(-1).slice(0, 2), ['دانشگاه', 0]);
  assert.ok(says.bars.every(([, p], k) => p <= 1 && (!k || p <= says.bars[k - 1][1])));
  for (let l = 0; l < 4; l++) assert.equal(judge(w, [0, 1, 2].map((c) => l * 3 + c)).kind, 'fits'); // what he wrote is never called wrong
  for (const [kind, ...x] of [
    ['fits', 'مامان', 'سوپر مارکت', 'شیر خرید'], ['fits', 'بابا', 'خانه', 'کتاب خواند'], ['fits', 'علی', 'مدرسه\u200cمون', 'مشق\u200cهاش رو نوشت'],
    ['fits', 'من', 'دانشگاه', 'خندید'], ['fits', 'سگ', 'حیاط', 'دوید'], ['fits', 'داداشم', 'ورزشگاه آزادی', 'دو تا گل زد'],
    ['thing', 'بابا', 'یخچال', 'خوابید'], ['thing', 'بابا', 'قابلمه', 'خندید'],
    ['animal', 'گربه', 'مدرسه', 'دیکته نوشت'], ['animal', 'یه دایناسور', 'حیاط', 'جوک گفت'],
    ['place', 'من', 'نونوایی', 'شنا کرد'], ['place', 'من', 'بازار', 'دوش گرفت'],
    ['new', 'من', 'هتل', 'شام خورد'], ['new', 'من', 'مدرسه', 'ویولن زد'], ['new', 'من', 'بازار', 'ماشین خرید'],
  ]) assert.equal(mixed(...x).kind, kind, x.join(' '));
  assert.equal(repaired(mixed('گربه', 'استخر', 'ماکارونی پخت')), 'یه آدم رفت توی آشپزخونه و ماکارونی پخت');
  assert.ok(about('ربات', 'کره\u200cی مریخ', 'چرخید').mine);
  assert.ok(SENTENCES > 300);
  // whatever it puts in place of the wrong piece fits
  for (const bk of [everyday, mine, READY]) for (let i = 0; i < 60; i++) {
    const x = { ...initialTalk(), bk };
    const say = oddOne(x, i);
    const j = judge(x, say);
    assert.ok(odd(j));
    if (j.fix) assert.ok(!odd(mixed(j.fix[0] ?? j.who, j.fix[1] ?? j.where, j.did)), repaired(j));
  }
});

test('he catches the strange sentence himself, then the smarter robot helps', () => {
  const pick = [0, 4, 2].map((i) => ({ type: 'w.pick', i }));
  let s = play(start(), go('book'), ...everyday.map((text) => ({ type: 'w.put', text })), go('talk'), ...pick);
  assert.match(talkPanel(s, null, null, 'phone'), /جور درمیاد؟/);
  assert.equal(talkBeat(s).next, null); // Enter does not answer for him
  s = play(s, { type: 'w.sure', v: false });
  assert.match(talkPanel(s, null, null, 'phone'), /مچش رو گرفتی/);
  assert.equal(play(s, { type: 'w.sure', v: true }), s);
  s = play(s, go('sense'));
  assert.deepEqual(s.w.odd, [0, 4, 2]);
  assert.ok(!/بیشتر با/.test(talkPanel(s, null, null, 'phone'))); // first he says it
  fine(s);
  s = play(s, { type: 'w.tap', i: 1 });
  assert.match(talkPanel(s, null, null, 'phone'), /مامان رفت توی بازار و سبزی خرید/);
  fine(s);
  const other = play(s, { type: 'w.other' });
  assert.notDeepEqual(other.w.odd, s.w.odd);
  assert.equal(other.w.tap, -1);
  // a book of words it has never read: it says so
  const strange = play(start(), go('book'), ...Array.from({ length: 12 }, (_, i) => ({ type: 'w.put', text: `زبلق${i}` })), go('sense'), { type: 'w.tap', i: 0 });
  assert.match(talkPanel(strange, null, null, 'phone'), /بلد نیست/);
  fine(strange);
  assert.equal(play(start(), go('sense')).w.odd.length, 3);
});

test('his voice: one recording for each different piece', () => {
  let s = play(written(), go('voice'));
  assert.equal(wanted(s.w).length, 12); // «من» only once, and «رفت توی»
  s = play(s, { type: 'w.voice', i: GO, id: 'abcdef', a: 0.1, b: 0.6 }, { type: 'w.voice', i: 0, id: 'abcdeg', a: 0, b: 0.4 });
  assert.equal(missing(s.w).length, 10);
  assert.equal(play(s, { type: 'w.voice', i: 1, id: '../x', a: 0, b: 1 }), s);
  const list = speech(s.w, [0, 1, 2]);
  assert.deepEqual(list.map((x) => x.i), [0, GO, 1, 2]);
  assert.ok(list.every((x, k) => !k || x.at >= list[k - 1].at + list[k - 1].d));
  s = wanted(s.w).reduce((x, i) => reduce(x, { type: 'w.voice', i, id: 'abcdefghij', a: 0.11, b: 1.22 }), s);
  assert.equal(missing(s.w).length, 0);
  fine(s);
  // another lesson in between costs nothing, "from the start" does
  const back = play(s, { type: 'lesson', id: 'ai' }, { type: 'lesson', id: 'talk' });
  assert.equal(missing(back.w).length, 0);
  assert.equal(play(back, { type: 'reset' }).w.bk.length, 0);
});

test('spoken() finds the voice between the silence', () => {
  const rate = 8000;
  const data = Float32Array.from({ length: rate * 2 }, (_, i) => (i > 5600 && i < 10400 ? 0.3 * Math.sin(i / 3) : 0.001 * Math.sin(i)));
  const [a, b] = spoken(data, rate);
  assert.ok(Math.abs(a - 0.66) < 0.03 && Math.abs(b - 1.38) < 0.03, `${a} ${b}`);
  for (let i = 0; i < 500; i++) data[i] = 0.3 * Math.sin(i / 3); // the end of a cough before it
  assert.deepEqual(spoken(data, rate), [a, b]);
  assert.equal(spoken(new Float32Array(8000), rate), null);
});

test('traps: real ones stand in the book, made ones do not', () => {
  let s = play(written(), go('fake'), { type: 'w.ask' });
  assert.ok(!inBook(s.w, s.w.say));
  for (let i = 0; i < TRAPS; i++) {
    s = play(s, { type: 'w.trap', v: i === 1 });
    assert.equal(inBook(s.w, s.w.trap.s), i === 1);
    const secret = talkPanel(s, null, null, 'show') + JSON.stringify(talkBeat(s));
    assert.ok(!/واقعیه|ساختگیه/.test(secret)); // only Yasin's phone tells
    assert.match(talkPanel(s, null, null, 'phone'), /لو نده/);
    s = play(s, { type: 'w.vote', v: true });
  }
  assert.equal(s.w.fool, 2);
  assert.equal(play(s, { type: 'w.trap', v: true }), s);
});

test('the phone may do everything but turn pages; the link opens the same robot', () => {
  assert.equal(start().turn, true);
  for (const type of ['w.put', 'w.voice', 'w.trap', 'w.film']) assert.ok(GUEST_ACTIONS.has(type));
  const code = radioCode(written().w, 'پشمک');
  assert.ok(code.length < 500);
  assert.deepEqual(readRadio(code), { name: 'پشمک', bk: mine });
  for (const bad of ['', '1.', '2.abc', `${code}x%`, '1.aaaaaaaaaaaaaaaaaaaaaaaaaaa']) assert.equal(readRadio(bad), null);
  // this very link is out there: it must open for ever
  assert.deepEqual(readRadio(radioCode(initialTalk(), 'ربات')).bk, READY);
  assert.equal(bookOf(initialTalk()).length, 12);
});
