// Teaches his own AI with a finger on the glass, in three windows, with 3D, then opens its link.
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/ai.mjs [folder for pictures]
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
const press = (page, action) => page.locator(`[data-act='${JSON.stringify(action)}']`).first().dispatchEvent('click');
const next = () => teacher.keyboard.press('ArrowLeft');

const now = () => teacher.evaluate(() => window.dars.hub.state);
const until = (test, arg) => teacher.waitForFunction(test, arg);
const a = (type, rest) => ({ type: `a.${type}`, ...rest });
const lines = {
  triangle: [[[14, 4], [4, 23], [24, 23], [14, 4]]],
  zigzag: [[[5, 5], [23, 5], [6, 23], [23, 23]]],
  cross: [[[14, 4], [14, 24]], [[4, 14], [24, 14]]],
  spiral: [[[14, 14], [18, 14], [18, 19], [9, 19], [9, 9], [22, 9], [22, 24], [5, 24]]],
};
/** Draws with a finger on the glass; `shift` moves and bends it a little. */
async function draw(page, name, shift = 0) {
  const spot = await page.evaluate(() => { // dots to pixels: measured once, in the middle
    const { stage } = window.dars.show;
    const box = document.querySelector('canvas').getBoundingClientRect();
    const all = [];
    for (let y = 2; y < box.height; y += 6) for (let x = 2; x < box.width; x += 6) {
      const i = stage.dotUnder(x, y);
      if (i >= 0) all.push([i % 28, Math.floor(i / 28), box.left + x, box.top + y]);
    }
    const ends = (k) => [Math.min(...all.map((p) => p[k])), Math.max(...all.map((p) => p[k]))];
    const free = all.filter((p) => document.elementFromPoint(p[2], p[3])?.tagName === 'CANVAS').length / all.length;
    return { free, x: [...ends(0), ...ends(2)], y: [...ends(1), ...ends(3)] };
  });
  assert.ok(spot.free > 0.97, `something lies on the glass: ${spot.free}`);
  const put = (v, [d0, d1, p0, p1]) => p0 + ((v - d0) / (d1 - d0)) * (p1 - p0);
  const at = ([x, y]) => [put(x, spot.x), put(y, spot.y)];
  // events inside the page: with software 3D every real mouse step would wait for a whole picture
  const path = lines[name].map((line) => line.map(([x, y], i) => at(i ? [x + shift * (i % 2 ? -1 : 1), y - shift] : [x, y])));
  await page.evaluate(async (all) => {
    const fire = (type, [x, y], buttons) => document.elementFromPoint(x, y).dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, buttons, bubbles: true, pointerId: 1 }));
    for (const line of all) {
      fire('pointerdown', line[0], 1);
      for (let i = 1; i < line.length; i++) for (let k = 1; k <= 8; k++) {
        fire('pointermove', [0, 1].map((c) => line[i - 1][c] + ((line[i][c] - line[i - 1][c]) * k) / 8), 1);
        await new Promise((r) => setTimeout(r, 12));
      }
      fire('pointerup', line.at(-1), 0);
    }
  }, path);
}
const has = (k) => until((n) => window.dars.hub.state.a.ex.length === n, k);
const settle = () => phone.waitForTimeout(1500); // the room is quiet, nothing moves the glass

await teacher.selectOption('.which', 'ai');
await until(() => window.dars.hub.state.lesson === 'ai' && window.dars.hub.state.turn);
await teacher.fill('.do [name="v"]', 'پشمک');
await teacher.keyboard.press('Enter');
await until(() => window.dars.hub.state.a.name === 'پشمک');
await same('1-powers');
const SIGNS = ['triangle', 'zigzag', 'cross'];
for (const [k, i] of [[0, 0], [1, 1], [2, 2]]) {
  await phone.waitForSelector(`[data-act='${JSON.stringify(a('power', { i }))}']`);
  await press(phone, a('power', { i }));
  await until((n) => window.dars.hub.state.a.sp.length === n, k + 1);
  await settle();
  await draw(phone, SIGNS[k]);
  await phone.waitForSelector(`[data-act='{"type":"a.keep"}']`);
  if (k === 2) await same('1-sign');
  else await phone.waitForTimeout(300);
  await press(phone, a('keep'));
  await has(k + 1);
}
await settle();
await draw(phone, 'zigzag', 1);
await until(() => window.dars.hub.state.a.ink.some((r) => r));
await same('1-knows-nothing');
await next();
await until(() => window.dars.hub.state.s === 1);
await phone.waitForSelector(`[data-act='{"type":"a.train"}']`);
await press(phone, a('train'));
await phone.waitForSelector('[data-learn]');
await phone.waitForFunction(() => { const w = parseFloat(document.querySelector('[data-learn]')?.style.width); return w > 20 && w < 95; });
if (out) await phone.screenshot({ path: `${out}/2-learning-phone.png` });
await phone.waitForFunction(() => !document.querySelector('[data-learn]'), null, { timeout: 30000 });
let right = 0;
for (const [n, k] of [0, 1, 2].entries()) {
  await settle();
  await draw(phone, SIGNS[k], 1);
  const button = JSON.stringify(a('tell', { k }));
  await phone.waitForSelector(`[data-act='${button}']`);
  await phone.waitForTimeout(400);
  if (n === 1) await same('2-test');
  await press(phone, a('tell', { k }));
  await has(4 + n);
  right = (await now()).a.ok;
}
assert.equal(right, 3, 'it knows what he draws by hand');
await same('2-right');
await next();
await until(() => window.dars.hub.state.s === 2);
await settle();
await draw(phone, 'spiral');
await phone.waitForSelector(`[data-act='{"type":"a.tell","k":3}']`);
await phone.waitForTimeout(400);
await same('3-stranger');
await press(phone, a('tell', { k: 3 }));
await has(7);
await phone.waitForSelector(`[data-act='{"type":"a.box"}']`);
await press(phone, a('box'));
await phone.waitForSelector(`[data-act='{"type":"a.train"}']`);
await same('3-box');
await press(phone, a('train'));
await until(() => window.dars.hub.state.a.bx);
await phone.waitForFunction(() => !document.querySelector('[data-learn]'), null, { timeout: 30000 });
await settle();
await draw(phone, 'spiral', 1);
await phone.waitForSelector(`[data-act='{"type":"a.tell","k":3}']`);
await phone.waitForTimeout(400);
assert.match(await phone.textContent('.panel h1'), /هیچ/);
await same('3-none');
await next();
await until(() => window.dars.hub.state.s === 3);

/** One monster: the sign it fears, drawn by hand; nobody presses anything after that. */
const NEED = async (page) => SIGNS[await page.evaluate(() => { const h = document.querySelector('.panel h1').textContent; return ['آتیش', 'رعد', 'یخ'].findIndex((w) => h.includes(w)); })];
async function defend(page, state, upto) {
  for (;;) {
    const before = await state();
    if (before.g.n >= upto) return;
    await page.waitForFunction((l) => window.dars.show.state.a.g.last[0] === l, before.g.last[0]);
    await page.waitForTimeout(900);
    await draw(page, await NEED(page), before.g.n % 2);
    for (let i = 0; (await state()).g.last[0] === before.g.last[0]; i++) {
      assert.ok(i < 150, 'the robot never fired');
      await page.waitForTimeout(100);
    }
  }
}
await phone.waitForSelector(`[data-act='{"type":"a.go","w":0}']`);
await press(phone, a('go', { w: 0 }));
await until(() => window.dars.hub.state.a.g);
await defend(phone, async () => (await now()).a, 2);
await same('4-game');
await defend(phone, async () => (await now()).a, 6);
const played = (await now()).a;
console.log('hits', played.g.hits, 'casts', played.g.last[0]);
assert.ok(played.g.hits >= 5, `only ${played.g.hits} hits`);
await same('4-over');
// his brother plays with the mouse on the shared window; this time nobody draws, the monsters come through by themselves
await press(show, a('go', { w: 1 }));
await until(() => window.dars.hub.state.a.g.w === 1);
await until(() => window.dars.hub.state.a.g.n === 1 && window.dars.hub.state.a.g.hits === 0, null);
await draw(show, await NEED(show));
await until(() => window.dars.hub.state.a.g.last[0] >= 2);
await same('4-brother');
await next(); // leaving in the middle of the game
await next();
await teacher.selectOption('.where', '4');
await until(() => window.dars.hub.state.s === 4 && !window.dars.hub.state.a.end);
await same('5-gift');
const size = await teacher.evaluate(() => JSON.stringify(window.dars.hub.state).length);
console.log('state', size);

// the link is the brain
const url = await phone.evaluate(async () => { let u; navigator.share = async (x) => (u = x.url); document.querySelector('.panel [data-brain]').click(); await new Promise((r) => setTimeout(r, 100)); return u; });
await teacher.click('.do [data-brain]');
await teacher.waitForTimeout(200);
assert.equal(await teacher.evaluate(() => navigator.clipboard.readText()), url);
console.log('link', url.length);
const other = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
const friend = await other.newPage();
watch(friend, 'friend');
await friend.goto(url);
await friend.waitForFunction(() => window.dars?.show?.state);
assert.match(await friend.textContent('h1'), /پشمک/);
await friend.waitForTimeout(1500);
if (out) await friend.screenshot({ path: `${out}/6-friend.png` });
await press(friend, a('go', { w: 0 }));
await defend(friend, () => friend.evaluate(() => window.dars.hub.state.a), 2);
assert.ok((await friend.evaluate(() => window.dars.hub.state.a.g.hits)) >= 1, 'it knows the signs in a friend\'s hand');
await friend.waitForTimeout(600);
if (out) await friend.screenshot({ path: `${out}/6-friend-plays.png` });
assert.equal(await friend.evaluate(() => Object.keys({ ...localStorage, ...sessionStorage }).filter((k) => k.includes('state')).length), 0, 'a visit leaves nothing behind');
await friend.goto('about:blank');
await friend.goto(`${base}#jadu=1.zz`); // a broken link ends at the door, not in the dark
await friend.waitForSelector('.door button');
await other.close();

assert.deepEqual(errors, []);
console.log('RESULT=OK ai');
await browser.close();
server.close();
