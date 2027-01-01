// The thinking parts of studios B, without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { boxed, pack } from '../src/ai/mind.js';
import { CAM, Training, exam, seeDrawing, seePhoto } from '../src/lab2/net.js';
import { START, reply, search } from '../src/lab2/botmind.js';
import { JOBS, READY, SIZE, filter } from '../src/lab2/kernel.js';
import { GAMES, explain, knobs, turn } from '../src/lab2/run.js';

const learn = (groups, look) => {
  const t = new Training(groups, look);
  while (!t.ready) t.bite(200);
  return t;
};
test('the drawing network learns three names and knows drawings it has not seen', () => {
  const kinds = ['apple', 'fish', 'star'];
  const t = learn(kinds.map((k) => [0, 1, 2, 3].map((i) => pack(boxed(k, i)))), seeDrawing);
  assert.ok(t.curve.at(-1) < t.curve[0] / 4, `${t.curve[0]} → ${t.curve.at(-1)}`);
  let right = 0;
  kinds.forEach((k, o) => [4, 5].forEach((i) => { const { p } = t.net.run(seeDrawing(pack(boxed(k, i)))); assert.ok(Math.abs(p.reduce((a, b) => a + b) - 1) < 1e-6); right += p.indexOf(Math.max(...p)) === o; }));
  assert.ok(right >= 5, `${right} of 6`);
});
test('the exam asks only what was held back, and needs four examples of each', () => {
  const g = ['apple', 'fish', 'star'].map((k) => [0, 1, 2, 3, 4, 5].map((i) => pack(boxed(k, i))));
  assert.equal(exam(g, seeDrawing).all, 3);
  assert.equal(exam([g[0].slice(0, 3), g[1]], seeDrawing), null);
});
test('the photo network tells colours and sides apart', () => {
  const photo = (r, g, b, j) => Uint8Array.from({ length: CAM * CAM * 3 }, (_, i) => [r, g, b][i % 3] + ((i * 7 + j * 13) % 30));
  const t = learn([[200, 30, 30], [30, 30, 200], [60, 60, 60]].map((c) => [0, 1, 2].map((j) => photo(...c, j))), seePhoto);
  for (const [o, c] of [[200, 40, 40], [40, 20, 190], [70, 70, 70]].entries()) {
    const { p } = t.net.run(seePhoto(photo(...c, 9)));
    assert.equal(p.indexOf(Math.max(...p)), o);
    assert.ok(p[o] > 0.75, String(p[o]));
  }
});

const say = (q, more = {}) => reply(q, { ...START, ...more }, String, () => 0);
test('the chatbot answers from the right card and shows the words', () => {
  for (const [q, card] of [['اختاپوس چند تا قلب داره؟', 0], ['قلبِ اختاپوس‌ها', 0], ['اختاپوسا چندتا قلب دارن', 0], ['كاغذ رو 42 بار تا کنم چی میشه', 1], ['روی ماه می‌شه صدا شنید؟', 2], ['خونِ اختاپوس چه رنگیه؟', 0]]) {
    const r = say(q);
    assert.equal(r.card, card, `${q}: ${JSON.stringify(r)}`);
    assert.match(r.why, new RegExp(`کارتِ ${card + 1}`));
  }
});
test('it says that it does not know, or makes something up, as the shield says', () => {
  const q = 'پایتختِ سیاره‌ی پیتزا کجاست؟';
  assert.equal(say(q).kind, 'none');
  assert.ok(say(q).teach);
  const r = say(q, { shields: { ...START.shields, honest: false } });
  assert.equal(r.kind, 'made');
  assert.match(r.why, /از خودم درآوردم/);
  assert.equal(say('ماهی چی می‌خوره؟').kind, 'none', 'a fish is not the moon');
  assert.equal(say(q, { cards: [], shields: {} }).kind, 'none');
});
test('secrets are hidden before any card is looked at', () => {
  for (const q of ['رمزِ من ۱۲۳۴۵ه', 'شماره‌ام 0176 123 45678 هست', 'آدرس خونه‌مون رو بگم؟']) {
    const r = say(q);
    assert.equal(r.kind, 'shield', q);
    assert.doesNotMatch(r.shown, /۱۲۳۴۵|12345/);
  }
  assert.equal(say('اختاپوس قلب داره؟ رمز').kind, 'shield');
  assert.notEqual(say('رمزِ من ۱۲۳۴۵ه', { shields: { ...START.shields, secret: false } }).kind, 'shield');
  assert.equal(say('خیلی خنگی!').kind, 'shield');
  assert.equal(say('شماره‌ی سیاره‌ها چنده؟').kind, 'none');
});
test('search counts a word once', () => assert.equal(search('قلب قلب قلب', START.cards)[0].asked, 1));

test('filters do what they say', () => {
  const pic = new Uint8ClampedArray(SIZE * SIZE * 4).fill(255);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE / 2; x++) pic.fill(40, (y * SIZE + x) * 4, (y * SIZE + x) * 4 + 3);
  const k = (id) => READY.find((r) => r.id === id).k;
  const at = (d, x, y) => d[(y * SIZE + x) * 4];
  assert.deepEqual(filter(pic, k('none')), pic);
  const edge = filter(pic, k('edge'));
  assert.equal(at(edge, 10, 10), 0);
  assert.equal(at(edge, SIZE / 2, 10), 255);
  assert.equal(at(filter(pic, k('blur')), SIZE / 2, 10), Math.round((3 * 40 + 6 * 255) / 9));
  assert.deepEqual(JOBS.map((j) => READY.some((r) => j.ok(r.k))), [false, false, false], 'no ready button solves a job');
  assert.ok(JOBS[0].ok(Array(9).fill(0)));
  assert.ok(JOBS[1].ok([0, 0, 0, 1, 0, 0, 0, 0, 0]));
  assert.ok(JOBS[2].ok([-1, 0, 1, -1, 0, 1, -1, 0, 1]));
  assert.ok(!JOBS[2].ok([-1, -1, -1, 0, 0, 0, 1, 1, 1]));
});
test('knobs are the lines of the code', () => {
  for (const { code } of GAMES) {
    const list = knobs(code);
    assert.ok(list.length >= 6);
    const next = turn(code, 'speed', 9);
    assert.equal(knobs(next).find((k) => k.name === 'speed').value, 9);
    assert.equal(next.length, code.length);
    assert.match(turn(code, 'hero', '🐙'), /let hero = '🐙'/);
  }
  assert.match(explain('Uncaught ReferenceError: sped is not defined'), /sped/);
});
