// The browser still has a page of yesterday: the small copy and the phone must show the same lesson as the teacher.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/stale.mjs <old index.html> [new index.html]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
let html = await readFile(process.argv[2]);
const fresh = await readFile(process.argv[3] ?? new URL('../index.html', import.meta.url));
const server = createServer((_, res) => res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=14400' }).end(html)).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const relay = '&relay=http://127.0.0.1:8787';
const browser = await chromium.launch({ args: ['--disable-3d-apis'] });
const teacher = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
await teacher.addInitScript(() => (window.DARS_AI = '/no-ai'));
await teacher.goto(`${base}#teacher${relay}`); // yesterday
await teacher.waitForFunction(() => window.dars?.hub.link);
const phone = await (await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true })).newPage();
const address = (link) => `${base}${link.replace(/^https:\/\/[^/]+\//, '')}`;
await phone.goto(address(await teacher.evaluate(() => window.dars.hub.link)));
await phone.click('.door button');
await phone.waitForFunction(() => window.dars?.show?.state);
html = fresh; // published
const said = [];
for (let i = 1; i <= 3; i++) {
  await teacher.reload();
  await teacher.waitForFunction(() => window.dars?.hub.line?.ws.readyState === 1 && window.dars.hub.link);
  await teacher.selectOption('.which', 'box');
  await teacher.selectOption('.which', 'num');
  await phone.goto('about:blank');
  await phone.goto(address(await teacher.evaluate(() => window.dars.hub.link)));
  await phone.waitForTimeout(3500);
  if (await phone.locator('.door button').count()) await phone.click('.door button');
  await phone.waitForTimeout(2500);
  const shown = (p) => p.evaluate(() => [window.dars?.show?.state?.lesson, document.querySelector('.panel')?.textContent.trim().slice(0, 30)].join(': ')).catch((e) => e.message.slice(0, 60));
  const [small, far] = [await shown(teacher.frames()[1]), await shown(phone)];
  const chip = await teacher.textContent('[data-copy] span');
  console.log(i, '| small:', small, '| phone:', far, '|', chip);
  said.push([small, far, chip]);
}
await browser.close();
server.close();
for (const [small, far, chip] of said) assert.ok(small === far && small.includes('num') && !small.includes('جعبه') && /وصله/.test(chip), 'another lesson than the teacher');
console.log('RESULT=OK');
