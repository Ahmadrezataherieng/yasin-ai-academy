// «همه‌چیز از اول»: one question, then everything is at the start, on his phone too.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/reset.mjs [folder for pictures]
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
const browser = await chromium.launch({ args: out ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--disable-3d-apis'] });
const laptop = await browser.newContext({ viewport: { width: 1366, height: 768 } });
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
const teacher = await open(laptop, `${base}#teacher&relay=${process.env.RELAY ?? 'http://127.0.0.1:8787'}`);
await teacher.waitForFunction(() => window.dars?.hub.line?.ws.readyState === 1 && window.dars.hub.link);
const phone = await open(mobile, `${base}#${(await teacher.evaluate(() => window.dars.hub.link)).split('#')[1]}`);
await phone.click('.door button');
await phone.waitForFunction(() => window.dars?.show?.state);
const state = () => teacher.evaluate(() => window.dars.hub.state);

const marks = () => teacher.evaluate(() => Object.keys(localStorage).filter((k) => k === 'dars-rahnama' || k.startsWith('dars-lab')));
const link = await teacher.evaluate(() => window.dars.hub.link);
const fresh = await state();
await teacher.click('[data-drawer="guide"]');
await teacher.evaluate(() => document.querySelector('[data-guide] [data-done]').click());
await teacher.evaluate(() => {
  localStorage.setItem('dars-lab-stars-gates', '[0,1]');
  localStorage.setItem('dars-lab2-bot', '{}');
  localStorage.setItem('dars-film', '{}');
});
assert.equal((await marks()).length, 3);
await teacher.click('.drawer[data-for="guide"] [data-shut]');
await teacher.selectOption('.which', 'duel');
await teacher.click('.judge span button:last-child');
await teacher.selectOption('.where', '2');
await phone.waitForFunction(() => window.dars.show.state.lesson === 'duel' && window.dars.show.state.s === 2);

await teacher.click('[data-restart]'); // the first click only asks
assert.equal((await state()).lesson, 'duel');
assert.equal((await marks()).length, 3);
for (const width of [1920, 1366, 1280]) {
  await teacher.setViewportSize({ width, height: 768 });
  if (out) await teacher.screenshot({ path: `${out}/w${width}.png` });
  const [high, wide] = await teacher.evaluate(() => [document.querySelector('.teacher header').offsetHeight, document.documentElement.scrollWidth - innerWidth]);
  assert.ok(high <= 76 && wide <= 0, `the header breaks at ${width}: ${high}, ${wide}`);
}
if (out) await teacher.screenshot({ path: `${out}/reset-ask.png` });
await teacher.click('[data-restart]');
await phone.waitForFunction((id) => window.dars.show.state.lesson === id && window.dars.show.state.s === 0, fresh.lesson);
const now = await state();
assert.deepEqual([now.lesson, now.s, now.score, now.d, now.n, now.c], [fresh.lesson, 0, fresh.score, fresh.d, fresh.n, fresh.c]);
assert.deepEqual(await marks(), []);
assert.equal(await teacher.evaluate(() => localStorage.getItem('dars-film') !== null), true, 'the last film can be brought back');
assert.equal(await teacher.evaluate(() => window.dars.hub.link), link, 'his link stays the same');
await teacher.click('[data-drawer="guide"]');
assert.equal(await teacher.locator('[data-guide] [data-done]').count() > 3, true);
assert.equal(await teacher.locator('[data-guide] details[data-done]').count(), 0, 'the guide is new');
if (out) await teacher.screenshot({ path: `${out}/reset.png` });
assert.deepEqual(errors, []);
console.log('RESULT=OK');
await browser.close();
server.close();
