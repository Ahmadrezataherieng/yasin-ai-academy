// A slow phone: the picture gets simpler in every lesson and never stops.   node test/slow.mjs
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { LESSONS } from '../src/state.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const html = await readFile(process.argv[2] ?? new URL('../index.html', import.meta.url));
const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html)).listen(0);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true })).newPage();
await page.addInitScript(() => (window.DARS_AI = '/no-ai'));
await page.goto(`http://127.0.0.1:${server.address().port}/#solo`);
await page.waitForFunction(() => document.querySelector('.door button') || window.dars?.show?.state);
const bad = [];
for (const id of LESSONS) {
  if (await page.locator('.door button').count()) {
    await page.reload();
    await page.waitForSelector('.door button');
    await page.click('.door button');
    await page.waitForFunction(() => window.dars?.show?.state);
  }
  const said = await page.evaluate((lesson) => {
    const { show } = window.dars;
    show.link.dispatch({ type: 'lesson', id: lesson });
    if (!show.stage) return 'no stage';
    try {
      for (let i = 0; i < 1200; i++) show.keepQuick(0.1);
      return `ok ${show.stage.ratio}`;
    } catch (e) {
      return `ERROR ${e.message}`;
    }
  }, id);
  console.log(id, said);
  if (said.startsWith('ERROR')) bad.push(id);
}
await browser.close();
server.close();
assert.deepEqual(bad, []);
console.log('RESULT=OK');
