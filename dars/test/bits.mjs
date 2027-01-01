// Builds the secret letter with real hands, in three windows, with 3D, then opens its link.
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/bits.mjs [folder for pictures]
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
const b = (type, rest) => ({ type: `b.${type}`, ...rest });
/** A finger on the bulb itself. */
async function bulb(page, i) {
  await page.waitForTimeout(700);
  const [p, before] = [await page.evaluate((k) => { const { stage } = window.dars.show; const l = stage.plan.lamps[k]; return stage.toScreen([l.x, l.y, 0]); }, i), (await now()).b.v];
  await page.mouse.click(p.x, p.y);
  await until((v) => window.dars.hub.state.b.v !== v, before);
}
const say = async (page, text) => {
  await page.fill('.panel [name=q]', text);
  await page.keyboard.press('Enter');
};
const ABC = 'ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی';
const spell = async (page, ch) => {
  const v = ABC.indexOf(ch) + 1;
  for (let i = 0; i < 6; i++) if ((v >> i) & 1) await bulb(page, i);
};

await teacher.selectOption('.which', 'box');
await teacher.selectOption('.which', 'bits');
await until(() => window.dars.hub.state.lesson === 'bits' && window.dars.hub.state.turn);
await same('1-one');
await bulb(phone, 0); // he answers «yes»
await press(phone, b('third'));
await until(() => window.dars.hub.state.b.full);
await same('1-full');
await press(phone, b('more'));
await phone.waitForSelector('.panel [name=q]');
await say(phone, 'گشنمه');
await until(() => window.dars.hub.state.b.m[2] === 'گشنمه');
await teacher.fill('.do [data-send="b.say"] input', 'بخواب');
await teacher.keyboard.press('Enter');
await until(() => window.dars.hub.state.b.m[3] === 'بخواب');
await same('1-own');
await next();
await same('2-pe');
await bulb(phone, 0);
await bulb(show, 1);
await until(() => window.dars.hub.state.b.v === 3);
await press(phone, b('next'));
await until(() => window.dars.hub.state.b.g === 1);
for (let g = 1; g < 3; g++) {
  await teacher.evaluate((v) => { const { hub } = window.dars; for (let i = 0; i < 5; i++) if (((hub.state.b.v ^ v) >> i) & 1) hub.dispatch({ type: 'b.flip', i }); }, [0, 12, 29][g]);
  await phone.waitForFunction((v) => window.dars.show.state.b.v === v, [0, 12, 29][g]);
  await press(phone, b('next'));
  await until((k) => window.dars.hub.state.b.g === k, g + 1);
}
for (let i = 0; i < 5; i++) await bulb(phone, i);
await same('2-stuck');
await press(phone, b('six'));
await until(() => window.dars.hub.state.b.six);
await bulb(phone, 5);
await same('2-ye');
await next();
for (const ch of 'یاسین') {
  await phone.waitForFunction(() => window.dars.show.state.b.v === 0);
  await spell(phone, ch);
  await phone.waitForSelector(`[data-act='{"type":"b.send"}']`);
  await press(phone, b('send'));
  await until((c) => window.dars.hub.state.b.word.endsWith(c), ch);
}
await same('3-name');
await teacher.fill('.do [data-send="b.ask"] input', 'کره');
await teacher.keyboard.press('Enter');
await until(() => window.dars.hub.state.b.q?.t === 'کره');
await phone.waitForSelector('.abc button');
await same('3-secret');
for (const ch of 'ااکره') await phone.locator('.abc button', { hasText: ch }).first().tap(), await phone.waitForTimeout(250);
await until(() => window.dars.hub.state.b.q.i === 3);
await same('3-read');
await next();
await phone.waitForTimeout(1500);
const corner = (k) => phone.evaluate((i) => { const { stage } = window.dars.show; const l = stage.plan.lamps[i]; return stage.toScreen([l.x, l.y, 0]); }, k);
const [from, to] = [await corner(7), await corner(56)];
await phone.mouse.move(from.x, from.y);
await phone.mouse.down();
await phone.mouse.move(to.x, to.y, { steps: 24 });
await phone.mouse.up();
await until(() => window.dars.hub.state.b.pic.every((r) => r));
await same('4-seal');
await next();
await same('5-write');
await say(phone, 'سلام بابا!');
await until(() => window.dars.hub.state.b.msg === 'سلام بابا');
assert.equal((await now()).b.q.w, 0);
await same('5-sent');
assert.equal(await phone.locator('.abc').count(), 0, 'he only watches');
assert.ok(!(await teacher.locator('.notes').textContent()).includes('سلام بابا'), 'the brother does not see it');
// the phone loses the line while the brother reads
await mobile.setOffline(true);
await phone.evaluate(() => window.dars.link.line.ws.close());
for (const ch of 'سلامبابا') await show.locator('.abc button', { hasText: ch }).first().click(), await show.waitForTimeout(200);
await until(() => window.dars.hub.state.b.q.i >= 9);
await mobile.setOffline(false);
await same('5-end');
// the link is the letter
const url = await phone.evaluate(async () => { let u; navigator.share = async (x) => (u = x.url); document.querySelector('[data-letter]').click(); await new Promise((r) => setTimeout(r, 100)); return u; });
await teacher.click('.do [data-letter]');
assert.equal(await teacher.evaluate(() => navigator.clipboard.readText()), url);
const friend = await mobile.newPage();
friend.on('pageerror', (e) => assert.fail(e.message));
await friend.goto(url);
assert.match(await friend.textContent('h1'), /یاسین/);
assert.ok(!(await friend.textContent('#app')).includes('سلام'));
if (out) await friend.screenshot({ path: `${out}/letter-read.png`, fullPage: true });
const fits = async (label) => assert.ok(await friend.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('.nameh').scrollWidth <= innerWidth), `${label} is too wide`);
await fits('reading');
for (const ch of 'بسلامبابا') await friend.locator('.abc button', { hasText: ch }).first().tap();
assert.equal(await friend.textContent('.message'), 'سلام بابا');
assert.equal(await friend.locator('.seal .on').count(), (await now()).b.pic.reduce((n, r) => n + r.toString(2).replaceAll('0', '').length, 0));
if (out) await friend.screenshot({ path: `${out}/letter-open.png`, fullPage: true });
// and the answer goes back the same way
await friend.click('[data-write]');
await friend.fill('[name=text]', 'آفرین یاسین');
await friend.fill('[name=from]', 'مامان');
await friend.keyboard.press('Enter');
const dot = await friend.locator('[data-dot="0"]').boundingBox();
const last = await friend.locator('[data-dot="7"]').boundingBox();
await friend.mouse.move(last.x + 5, last.y + 5);
await friend.mouse.down();
await friend.mouse.move(dot.x + 5, dot.y + 5, { steps: 20 });
await friend.mouse.up();
assert.equal(await friend.locator('.seal .on').count(), 8);
await fits('writing');
if (out) await friend.screenshot({ path: `${out}/letter-write.png`, fullPage: true });
const answer = await friend.evaluate(async () => { let u; navigator.share = async (x) => (u = x.url); document.querySelector('[data-send]').click(); await new Promise((r) => setTimeout(r, 100)); return u; });
await friend.goto('about:blank');
await friend.goto(answer);
await friend.click('[data-open]');
assert.equal(await friend.textContent('.message'), 'افرین یاسین');
for (const wrong of ['#nameh', '#nameh=1.zz']) {
  await friend.goto('about:blank');
  await friend.goto(base + wrong);
  await friend.waitForSelector('[name=text]');
}
await friend.close();
await teacher.focus('body');
await teacher.keyboard.press('Enter');
await until(() => window.dars.hub.state.lesson === 'ai');
assert.equal((await now()).turn, true); // there he builds, too
assert.deepEqual(errors.filter((x) => !x.includes('ERR_INTERNET_DISCONNECTED')), []); // it was offline on purpose
console.log('RESULT=OK bits');
await browser.close();
server.close();
