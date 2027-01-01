// The round in which he asks: on his phone nothing covers a button, whatever he picks.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/asking.mjs [1 = with pictures]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html)).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const laptop = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const mobile = await browser.newContext({ viewport: { width: 390, height: 740 }, hasTouch: true, isMobile: true });
await laptop.addInitScript(() => (window.DARS_AI = '/no-ai')); // the real painter stays out of it
await mobile.addInitScript(() => (Element.prototype.requestFullscreen = async () => {})); // a full screen cannot change its size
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


await teacher.selectOption('.which', 'duel');
await teacher.selectOption('.where', '3');
await phone.waitForSelector('[data-p="d.more-"]');
for (const [width, height] of [[390, 740], [360, 640], [412, 915]]) {
  await phone.setViewportSize({ width, height });
  for (let i = 0; i < 5; i++) {
    await phone.waitForTimeout(500);
    const [free, high] = await phone.evaluate(() => {
      const count = document.querySelector('.page').getBoundingClientRect();
      const all = [...document.querySelectorAll('.panel .btn')].map((x) => x.getBoundingClientRect());
      window.why = getComputedStyle(document.querySelector(".panel")).padding + document.querySelector(".panel").getBoundingClientRect().bottom + document.querySelector(".panel").className + document.getAnimations().length + " " + document.querySelector(".panel").scrollTop + JSON.stringify([count, ...all].map((r) => [r.left, r.top, r.right, r.bottom].map(Math.round)));
      return [all.every((r) => r.bottom <= innerHeight - 4 && r.left >= 0 && (r.bottom <= count.top || r.right < count.left || r.left > count.right)), document.querySelector('.panel h1').getBoundingClientRect().top / innerHeight];
    });
    assert.ok(free && high > 0.42, `${width}x${height}, ${i}: a button is covered or cut off, heading at ${high}, ${await phone.evaluate(() => window.why)}`);
    if (i === 1) {
      await phone.tap('.tiles.one .btn');
      await teacher.waitForFunction(() => window.dars.hub.state.d.q.length && !document.querySelector('.never'));
      await teacher.evaluate(() => window.dars.hub.dispatch({ type: 'd.guess', i: 0 }));
      await phone.waitForSelector('[data-p="d.on-"]');
      await phone.waitForTimeout(400);
      await phone.tap('[data-p="d.on-"]');
      await phone.waitForSelector('.tiles.one');
      if (process.argv[2]) await phone.waitForTimeout(1500), await phone.screenshot({ path: `/tmp/ask-${width}.png` });
    } else await phone.evaluate(() => document.querySelector('[data-p="d.more-"]').click());
  }
}
assert.deepEqual(errors, []);
console.log('RESULT=OK');
await browser.close();
server.close();
