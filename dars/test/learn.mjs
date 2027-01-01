// The short lessons on learning and seeing with a real finger, in three windows.
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/learn.mjs [folder for pictures]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { forPhones } from '../src/state.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });
const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html)).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const relay = process.env.RELAY ?? 'http://127.0.0.1:8787';

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const watch = (page, name) => {
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
};
const laptop = await browser.newContext({ viewport: { width: 1366, height: 700 }, permissions: ['clipboard-read', 'clipboard-write'] });
const mobile = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });

await laptop.addInitScript(() => (window.DARS_AI = '/no-ai')); // the real painter stays out of it
const teacher = await laptop.newPage();
watch(teacher, 'teacher');
await teacher.goto(`${base}#teacher&relay=${relay}`);
const [show] = await Promise.all([teacher.waitForEvent('popup'), teacher.click('[data-open]')]);
watch(show, 'show');
await show.waitForFunction(() => window.dars?.show.state);
await teacher.waitForFunction(() => window.dars.hub.link && window.dars.hub.line?.ws.readyState === 1);
const link = await teacher.evaluate(() => window.dars.hub.link);
const phone = await mobile.newPage();
watch(phone, 'phone');
await phone.goto(base + '#' + link.split('#')[1]);
await phone.click('.door button');
await phone.waitForFunction(() => window.dars?.show.state);

const views = { show, phone, preview: teacher.frames()[1] };
const state = (page) => page.evaluate(() => JSON.stringify(window.dars.show.state));
async function same(label) {
  const truth = async (name) => {
    const all = await teacher.evaluate(() => window.dars.hub.state);
    return JSON.stringify(name === 'phone' ? forPhones(all) : all);
  };
  for (const [name, page] of Object.entries(views)) {
    for (let i = 0, want; (await state(page)) !== (want = await truth(name)); i++) {
      assert.ok(i < 60, `${label}: ${name} shows ${await state(page)} instead of ${want} ${errors.join()}`);
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  if (out) {
    await new Promise((r) => setTimeout(r, 2200));
    await Promise.all([teacher, show, phone].map((p, i) => p.screenshot({ path: `${out}/${label}-${['teacher', 'show', 'phone'][i]}.png` })));
  }
  console.log('ok', label);
}
// a finger at a place of the picture, 120 x 100
const spot = (x, y) => phone.evaluate((p) => window.dars.show.stage.toScreen(p), [x, y]);
const touch = async (x, y) => { const p = await spot(x, y); await phone.touchscreen.tap(p.x, p.y); };
const fingers = await mobile.newCDPSession(phone);
async function drag(from, to) {
  const [a, b] = [await spot(...from), await spot(...to)];
  const send = (type, points) => fingers.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  await send('touchStart', [{ x: a.x, y: a.y }]);
  for (let i = 1; i <= 12; i++) await send('touchMove', [{ x: a.x + ((b.x - a.x) * i) / 12, y: a.y + ((b.y - a.y) * i) / 12 }]);
  await send('touchEnd', []);
}
const press = (text) => phone.locator('.panel .btn', { hasText: text }).first().tap();
const now = () => teacher.evaluate(() => window.dars.hub.state.learn);
const until = async (test, label) => {
  for (let i = 0; !test(await now()); i++) {
    assert.ok(i < 50, `${label} ${JSON.stringify(await now())} ${errors.join()}`);
    await new Promise((r) => setTimeout(r, 100));
  }
  await same(label);
};
const open = async (lesson, s = 0) => {
  await teacher.selectOption('.which', lesson);
  if (s) await teacher.evaluate((s) => window.dars.hub.dispatch({ type: 'go', s }), s);
  await phone.waitForFunction(([l, s]) => window.dars.show.state.lesson === l && window.dars.show.state.s === s && window.dars.show.stage.pen.hits.length + document.querySelectorAll('.panel .btn').length, [lesson, s]);
  await new Promise((r) => setTimeout(r, 200));
};

await open('see');
await touch(60, 36);
await until((l) => l.k === 1, 'typed one');
await open('see', 1);
await touch(36, 78);
await until((l) => l.hit === 1, 'banana');
await press('یه میوه');
await until((l) => l.g === 1, 'next fruit');
await open('see', 2);
await touch(90, 25);
await until((l) => l.x > 60 && l.y > 60, 'new fruit on the map');
await open('ways');
await press('مالِ بابا');
await until((l) => l.tags.length === 1, 'sock');
await open('ways', 3);
await press('یه حرکت');
await until((l) => l.k === 1, 'trick');
await press('آفرین');
await until((l) => l.told && Math.max(...l.p) === 2, 'applause');
await open('fair', 3);
await touch(75, 86);
await until((l) => l.add[0] === 'apple green', 'green apple');
await touch(18, 86);
await until((l) => l.add[1] === 'pear red', 'red pear');
await open('over', 2);
await press('یه خمِ نرم');
await until((l) => l.i === 1, 'soft curve');
await open('net', 1);
await touch(112, 30);
await until((l) => l.w[0] === 2, 'weight up');
await touch(49, 30);
await until((l) => l.w[1] === 0, 'weight down');
await open('net', 4);
await touch(104, 28);
await until((l) => l.on[0] === 1, 'switch');
await open('eye', 2);
await drag([68, 30], [112, 30]);
await until((l) => [...l.ink].filter((x) => x === '1').length >= 9, 'line drawn with the finger');
await press('پاک کن');
await until((l) => !l.ink.includes('1'), 'wiped');
await open('eye', 4);
await touch(60, 32);
await until((l) => l.ink.includes('1'), 'dot');
// the teacher's green button
await open('net', 2);
await teacher.evaluate(() => document.activeElement?.blur());
await teacher.keyboard.press('Enter');
await until((l) => l.k === 1, 'Enter in the teacher window');
assert.deepEqual(errors, []);
console.log('all good');
await browser.close();
server.close();
