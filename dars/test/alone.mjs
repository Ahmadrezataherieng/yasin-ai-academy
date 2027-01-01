// Between two calls and during one: studios alone, closed studios, the question from last time, help, one lesson anew.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/alone.mjs [folder for pictures]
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
const browser = await chromium.launch({ args: ['--disable-3d-apis'] });
const laptop = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const mobile = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
await laptop.addInitScript(() => (window.DARS_AI = '/no-ai')); // the real painter stays out of it
// a call last week, in which he finished the numbers
await laptop.addInitScript(() => localStorage.getItem('dars-way') || localStorage.setItem('dars-way', '{"f":{"num":7},"p":{"num":1023},"q":null,"last":"num"}'));
const errors = [];
const open = async (context, address) => {
  const p = await context.newPage();
  p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(address);
  return p;
};
const shot = (p, name) => out && p.screenshot({ path: `${out}/${name}.png` });
const online = (p) => p.waitForFunction(() => window.dars?.hub.line?.ws.readyState === 1 && window.dars.hub.link);

// the question from last time
let teacher = await open(laptop, `${base}#teacher&relay=${relay}`);
await online(teacher);
const address = `${base}#${(await teacher.evaluate(() => window.dars.hub.link)).split('#')[1]}`;
const phone = await open(mobile, address);
await phone.click('.door button');
await phone.waitForFunction(() => window.dars?.show?.state);
assert.match(await teacher.textContent('.speech h2'), /دفعه‌ی قبل/);
await shot(teacher, '1-offer');
await teacher.click('[data-next]');
await phone.waitForSelector('.lampsb');
await phone.waitForTimeout(700);
await shot(phone, '2-question');
await shot(teacher, '2-teacher');
for (const i of [0, 1, 3]) await phone.tap(`[data-p="m.tap-${i}"]`), await phone.waitForSelector(`[data-p="m.tap-${i}"].on`);
await phone.tap('[data-p^="m.check"]');
await phone.tap('[data-p^="m.next"]');
await phone.waitForSelector('.land');

// closed for him
await teacher.click('.links [data-drawer="locks"]');
await teacher.click('[data-lock="lab-cpu"]');
await teacher.click('[data-lock="time"]');
await teacher.waitForSelector('[data-lock="time"][aria-pressed="false"]');
await shot(teacher, '3-locks');
await teacher.click('.drawer[data-for="locks"] [data-shut]');
await phone.waitForSelector('[data-p="stop-time"].shut');
assert.match(await teacher.textContent('.leave'), /درسِ بعدی/);
assert.equal(await teacher.evaluate(() => window.dars.hub.state.g.lock.join()), 'time,lab-cpu');
await phone.tap('[data-p="m.land-2"]');
await phone.waitForSelector('[data-p="stop-lab-cpu"].shut:not([data-lab])');
await phone.waitForTimeout(500);
await shot(phone, '3-map');

// one lesson anew, and help after a minute (the clock of the page is moved on)
await teacher.selectOption('.which', 'num');
await teacher.selectOption('.where', '1');
await phone.waitForFunction(() => window.dars.show.state.lesson === 'num' && window.dars.show.state.s === 1);
assert.equal(await teacher.isVisible('.stuck'), false);
await teacher.evaluate(() => { const now = Date.now; Date.now = () => now() + 61000; });
await teacher.waitForSelector('.stuck:not([hidden])');
await shot(teacher, '4-stuck');
assert.equal(await phone.locator('.stuck').count(), 0);
await teacher.evaluate(() => (Date.now = () => performance.timeOrigin + performance.now() + 61000));
await phone.tap('.panel .btn');
await teacher.waitForSelector('.stuck', { state: 'hidden' });
await teacher.click('[data-again]');
assert.equal(await teacher.evaluate(() => window.dars.hub.state.s), 1, 'the first click only asks');
for (const width of [1920, 1366, 1280]) {
  await teacher.setViewportSize({ width, height: 768 });
  const [high, wide] = await teacher.evaluate(() => [document.querySelector('.teacher header').offsetHeight, document.documentElement.scrollWidth - innerWidth]);
  assert.ok(high <= 76 && wide <= 0, `the header breaks at ${width}: ${high}, ${wide}`);
}
await teacher.setViewportSize({ width: 1280, height: 768 });
await shot(teacher, '5-again');
await teacher.click('[data-again]');
await phone.waitForFunction(() => window.dars.show.state.s === 0);
assert.equal(await teacher.evaluate(() => window.dars.hub.state.g.f.num), 1);

// the call is over: the studios come by themselves, the closed one stays closed
await teacher.close();
await phone.waitForSelector('.alonebox .cards');
assert.equal(await phone.locator('.alonebox [data-studio="cpu"]').isDisabled(), true);
assert.equal(await phone.locator('.sos, .talk.guest').filter({ visible: true }).count(), 0, 'nobody would hear them');
await shot(phone, '6-alone');
await phone.tap('.alonebox [data-studio="gates"]');
await phone.waitForSelector('.alonebox .lab.open .view svg');
await phone.waitForTimeout(300);
await shot(phone, '7-studio');
await phone.tap('.alonebox [data-home]');
await phone.tap('.alonebox [data-studio="game"]');
await phone.waitForSelector('.alonebox .lab.plain .box > *');
const url = phone.url();

// his brother is back: the lesson comes back by itself
teacher = await open(laptop, `${base}#teacher&relay=${relay}`);
await phone.waitForSelector('.alonebox.back');
await phone.waitForSelector('.alonebox', { state: 'detached' });
assert.equal(phone.url(), url);
await phone.waitForFunction(() => window.dars.show.state.lesson === 'way' && window.dars.show.state.g.lock?.includes('lab-cpu'));
await phone.waitForSelector('.land');

// the link opened cold, without a call
await teacher.close();
await phone.close();
const later = await open(mobile, address);
await later.click('.door button');
await later.waitForSelector('.alonebox .cards');
assert.equal(await later.locator('.alonebox [data-studio="cpu"]').isDisabled(), true);
assert.deepEqual(errors, []);
console.log('RESULT=OK');
await browser.close();
server.close();
