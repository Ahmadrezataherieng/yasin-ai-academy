// Does Yasin's phone always follow? Old page, two teacher windows, a sleeping phone.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/follow.mjs
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const mine = html.match(/\b1[78]\d{8}\b/)[0]; // the version, see build.mjs
const page = (add) => html.replaceAll(mine, String(+mine + add));
let served = page(0);
const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(served)).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const tail = `&relay=${process.env.RELAY ?? 'http://127.0.0.1:8787'}`;
const browser = await chromium.launch({ args: ['--disable-3d-apis'] });
const laptop = await browser.newContext({ viewport: { width: 1366, height: 700 } });
const mobile = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
await laptop.addInitScript(() => (window.DARS_AI = '/no-ai')); // the real painter stays out of it
const errors = [];
const open = async (context, address) => {
  const p = await context.newPage();
  p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(address);
  return p;
};
const lesson = (p, id) => p.selectOption('.which', id);
const follows = (p, id) => p.waitForFunction((x) => window.dars?.show?.state?.lesson === x, id);
const ready = (p) => p.waitForFunction(() => window.dars?.hub.line?.ws.readyState === 1);

const old = await open(laptop, `${base}#teacher${tail}`);
await ready(old);
const room = (await old.evaluate(() => window.dars.hub.link)).split('#')[1];
const phone = await open(mobile, `${base}#${room}`);
await phone.click('.door button');
await follows(phone, 'time');

// 1. two teacher windows: the one that is used leads
const second = await open(laptop, `${base}#teacher${tail}`);
await old.waitForFunction(() => window.dars.hub.line.stopped);
await lesson(old, 'bits');
await follows(phone, 'bits');
await second.waitForFunction(() => window.dars.hub.line.stopped);
await lesson(second, 'ai');
await follows(phone, 'ai');
await old.close();
console.log('ok two teachers');

// 2. the phone slept and its line is dead without knowing it
await phone.evaluate(() => {
  const { line } = window.dars.link;
  clearInterval(line.beat);
  line.ws.onmessage = null;
  line.heard = 0;
});
await lesson(second, 'box');
await phone.waitForTimeout(300);
await phone.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
await follows(phone, 'box');
assert.equal(await phone.evaluate(() => window.dars.link.line.ws.readyState), 1);
console.log('ok sleeping phone');

// 3. a new version: the phone renews itself, without the door
served = page(10);
await second.reload();
await ready(second);
await phone.waitForURL(/\?v=/);
await lesson(second, 'ai');
await follows(phone, 'ai');
assert.equal(await phone.locator('.door').count(), 0);
console.log('ok old phone');

// 4. an old teacher window hears that there is a newer page
served = page(20);
await phone.goto(`${base}?v=1#${room}`);
await second.waitForSelector('[data-renew]:not([hidden])');
await second.click('[data-renew]');
await second.waitForURL(/\?v=/);
await ready(second);
await lesson(second, 'time');
await follows(phone, 'time');
console.log('ok old teacher');

// 5. the teacher's address on a phone says so
const wrong = await open(mobile, `${base}#teacher`);
await wrong.waitForSelector('.door');
await wrong.close();
assert.deepEqual(errors, []);
console.log('RESULT=OK follow');
await browser.close();
server.close();
