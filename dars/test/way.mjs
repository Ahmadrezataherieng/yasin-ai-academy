// The map, the quiz and the two pages with a real finger, in three windows (no 3D here; about 30 s).
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/way.mjs [folder for pictures]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');

const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });
const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html)).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const relay = process.env.RELAY ?? 'http://127.0.0.1:8787';
const browser = await chromium.launch();
const errors = [];
const watch = (page, name) => page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
const laptop = await browser.newContext({ viewport: { width: 1366, height: 700 } });
const mobile = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
await laptop.addInitScript(() => (window.DARS_AI = '/no-ai'));
const teacher = await laptop.newPage();
watch(teacher, 'teacher');
const sent = []; // everything that leaves the laptop
teacher.on('websocket', (ws) => ws.on('framesent', (f) => sent.push(String(f.payload))));
await teacher.goto(`${base}#teacher&relay=${relay}`);
const [show] = await Promise.all([teacher.waitForEvent('popup'), teacher.click('[data-open]')]);
watch(show, 'show');
await teacher.waitForFunction(() => window.dars.hub.link && window.dars.hub.line?.ws.readyState === 1);
const phone = await mobile.newPage();
watch(phone, 'phone');
phone.setDefaultTimeout(8000);
await phone.goto(base + '#' + (await teacher.evaluate(() => window.dars.hub.link)).split('#')[1]);
await phone.click('.door button');
const state = () => teacher.evaluate(() => window.dars.hub.state);
const until = (page, fn, arg) => page.waitForFunction(fn, arg, { timeout: 60000 });
const shot = async (label) => {
  if (out) await teacher.waitForTimeout(900), await Promise.all([[teacher, 'teacher'], [show, 'show'], [phone, 'phone']].map(([p, n]) => p.screenshot({ path: `${out}/${label}-${n}.png` })));
  console.log('ok', label);
};

// the map is the first page; the finger changes the land, but never the lesson
await until(phone, () => document.querySelectorAll('.stop').length === 4);
await phone.tap('[data-p="m.land-1"]');
await until(show, () => document.querySelector('.lands .now')?.dataset.p === 'm.land-1');
await phone.tap('[data-p="stop-ai"]');
await phone.waitForTimeout(400);
assert.equal((await state()).lesson, 'way');
await shot('map');

// the show goes into a lesson and comes back with a star
await show.click('[data-p="stop-ai"]');
await until(phone, () => window.dars.show.state.lesson === 'ai');
await teacher.selectOption('.which', 'way');
await until(phone, () => document.querySelector('[data-p="stop-ai"] .on'));
await shot('star');

// he was in a studio alone on his phone: the map brings the stars along
await phone.evaluate(() => localStorage.setItem('dars-labs', '{"maze":2}'));
await teacher.selectOption('.which', 'box');
await teacher.waitForTimeout(3100);
await teacher.selectOption('.which', 'way');
await until(teacher, () => window.dars.hub.state.g.f['lab-maze'] === 3);
await shot('studio');

// quiz, every answer by finger
await teacher.keyboard.press('ArrowLeft');
await phone.tap('[data-p="m.start-"]');
await until(teacher, () => window.dars.hub.state.m.q);
const count = (await state()).m.q.l.length;
const { QUESTIONS } = await import('../src/way/questions.js');
for (let i = 0; i < count; i++) {
  await until(phone, (i) => window.dars.show.state.m.q?.i === i && !window.dars.show.state.m.q.r, i);
  const x = QUESTIONS[(await state()).m.q.l[i]];
  const taps = x.kind === 'lamps' ? [...Array(x.n).keys()].filter((k) => x.v & (1 << k)) : x.kind === 'order' ? x.seq : i === 0 ? [(x.ok + 1) % x.a.length, x.ok] : [x.ok];
  for (const k of taps) {
    const before = JSON.stringify((await state()).m.q);
    await phone.tap(`[data-p="m.tap-${k}"]`);
    await until(teacher, (was) => JSON.stringify(window.dars.hub.state.m.q) !== was, before);
    await until(phone, (q) => JSON.stringify(window.dars.show.state.m.q) === q, JSON.stringify((await state()).m.q));
  }
  if (x.kind === 'lamps') await phone.tap('[data-p="m.check-"]');
  if (i === 0) await shot('quiz');
  await phone.tap('[data-p="m.next-"]');
}
await until(phone, () => window.dars.show.state.m.q.end);
assert.deepEqual((await state()).g.q, [count - 1, count]);
await shot('result');

// the two pages: he writes everything himself, and Yasin sees nothing of it before he gives them to him
await teacher.keyboard.press('ArrowLeft');
await until(phone, () => window.dars.show.screen === 'papers');
await phone.waitForTimeout(300);
assert.equal(await phone.locator('canvas[data-doc]').count(), 0);
await teacher.click('[data-edit=cert]');
await teacher.waitForSelector('.editor [name="cert.did"]');
const facts = await teacher.inputValue('[name="cert.facts"]');
assert.match(facts, /ستاره/); // worked out by the app
await teacher.fill('.editor [name=yasin]', 'یاسین آزمایشی‌پور');
await teacher.fill('.editor [name=me]', 'احمدرضا آزمایشی‌پور');
await teacher.fill('[name="cert.facts"]', 'نمره: ۲۰ از ۲۰');
await teacher.press('[name="cert.facts"]', 'Enter'); // turns no page
await teacher.fill('[name="cert.title"]', 'لوح');
await teacher.click('[data-auto="cert.title"]');
assert.equal(await teacher.inputValue('[name="cert.title"]'), 'گواهی‌نامه');
await teacher.fill('[name="cert.did"]', 'یک متنِ خیلی بلند که باید کوچک شود و جا بگیرد. '.repeat(20).slice(0, 400));
await teacher.locator('[data-sign]').scrollIntoViewIfNeeded();
const pad = await teacher.locator('[data-sign]').boundingBox();
await teacher.mouse.move(pad.x + 30, pad.y + 60);
await teacher.mouse.down();
for (const [x, y] of [[80, 20], [120, 70], [170, 25], [230, 60]]) await teacher.mouse.move(pad.x + x, pad.y + y, { steps: 6 });
await teacher.mouse.up();
assert.match(await teacher.evaluate(() => JSON.parse(localStorage.getItem('dars-names')).sign), /^data:image\/png/);
await teacher.waitForTimeout(700);
if (out) await teacher.screenshot({ path: `${out}/editor-cert.png` });
await teacher.click('[data-tab=sheet]');
await teacher.fill('.editor [name=school]', 'دبستانِ آزمایشی');
await teacher.fill('[name="sheet.value1"]', '۲۰ از ۲۰');
await teacher.fill('[name="sheet.hello"]', 'سلام معلمِ عزیز، این برگه کارِ یاسین است.');
await teacher.waitForTimeout(500);
if (out) await teacher.screenshot({ path: `${out}/editor-sheet.png` });
await teacher.click('[data-done]');
assert.equal((await state()).s, 2);
assert.equal(await phone.locator('canvas[data-doc]').count(), 0);
assert.ok(sent.length > 5 && !sent.some((x) => /آزمایشی|image\/|"md"/.test(x)), 'something left the laptop too early');
await shot('waiting');
for (const [kind, name] of [['cert', 'govahi-yasin.pdf'], ['sheet', 'barge-madrese-yasin.pdf']]) {
  const [file] = await Promise.all([teacher.waitForEvent('download'), teacher.click(`[data-pdf=${kind}]`)]);
  assert.equal(file.suggestedFilename(), name);
  const bytes = await readFile(await file.path());
  assert.ok(bytes.subarray(0, 5).toString() === '%PDF-' && bytes.length > 200000, `${name} ${bytes.length}`);
  if (out) await file.saveAs(`${out}/${name}`);
}

// he gives them: the phone has both, keeps them, and saves them by itself
await teacher.click('.message .quiet, .speech .quiet');
const ready = () => document.querySelectorAll('[data-savedoc]:not([disabled])').length === 2;
await phone.waitForFunction(ready, null, { timeout: 30000 });
await teacher.waitForFunction(() => document.querySelector('[data-deskline]').textContent.includes('رسید. خودش'));
await shot('given');
const save = async (kind, name) => {
  const [file] = await Promise.all([phone.waitForEvent('download'), phone.tap(`[data-savedoc=${kind}]`)]);
  assert.equal(file.suggestedFilename(), name);
  const bytes = await readFile(await file.path());
  assert.ok(bytes.subarray(0, 5).toString() === '%PDF-' && bytes.length > 100000, `${name} ${bytes.length}`);
  console.log('ok', name, Math.round(bytes.length / 1024), 'kB');
  if (out) await file.saveAs(`${out}/phone-${name}`);
};
await save('cert', 'govahi-yasin.pdf');
await save('sheet', 'barge-madrese-yasin.pdf');
await phone.tap('[data-p="doc-sheet"]');
await until(phone, () => document.querySelector('.one [data-savedoc=sheet]:not([disabled])'));
await shot('big');
await phone.tap('[data-p="doc-sheet"]');
assert.ok(!sent.some((x) => /آزمایشی/.test(x)), 'a name went out as text');
const stored = await (await fetch(`${relay}/state?room=${new URLSearchParams(new URL(phone.url()).hash.slice(1)).get('y')}`)).text();
assert.ok(!/image|آزمایشی/.test(stored), 'the relay keeps a page');
const before = sent.length;
await phone.reload();
await phone.waitForFunction(ready, null, { timeout: 30000 });
assert.ok(!sent.slice(before).some((x) => x.includes('"md"')), 'after a reload the phone has its own copy');

// a change afterwards reaches him only with another press; the pages can be taken back
await teacher.click('[data-edit=cert]');
await teacher.click('[data-auto="cert.facts"]');
await until(teacher, (x) => document.querySelector('[name="cert.facts"]').value === x, facts);
assert.equal(await teacher.inputValue('[name="cert.facts"]'), facts);
await teacher.click('[data-done]');
await until(teacher, () => document.querySelector('[data-deskline]').textContent.includes('نسخه‌ی قبلی'));
const first = (await state()).m.give.cert;
await teacher.click('[data-give]');
await until(teacher, (id) => window.dars.hub.state.m.give.cert !== id, first);
await phone.waitForFunction(ready, null, { timeout: 30000 });
await teacher.click('[data-takeback]');
await until(phone, () => !document.querySelector('[data-doc]'));

// tomorrow, in a new window, the stars are still there
await teacher.close();
const again = await laptop.newPage();
watch(again, 'again');
await again.goto(`${base}#teacher&relay=${relay}`);
await until(again, (n) => window.dars.hub.state.g.q?.[1] === n && window.dars.hub.state.g.f.ai === 1, count);
assert.deepEqual(errors, []);
console.log('OK');
await browser.close();
server.close();
