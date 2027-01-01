// A phone whose internet blocks live lines (VPN, filter): it is counted, follows and can press. And a link of a teacher who is not there says so.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/blocked.mjs
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html)).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--disable-3d-apis'] });
const errors = [];
const teacher = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
teacher.on('pageerror', (e) => errors.push(e.message));
await teacher.addInitScript(() => (window.DARS_AI = '/no-ai'));
await teacher.goto(`${base}#teacher&relay=http://127.0.0.1:8787`);
await teacher.waitForFunction(() => window.dars?.hub.link && window.dars.hub.line.ws.readyState === 1);
await teacher.selectOption('.which', 'see');
const link = `${base}#${(await teacher.evaluate(() => window.dars.hub.link)).split('#')[1]}`;
const open = async (blocked) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true })).newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  if (blocked === 'refused') await page.addInitScript(() => { window.WebSocket = class { constructor() { this.readyState = 3; setTimeout(() => this.onclose?.({ code: 1006 }), 50); } close() {} }; });
  if (blocked === 'hangs') await page.addInitScript(() => { window.WebSocket = class { readyState = 0; close() { this.onclose?.({ code: 1006 }); } }; });
  await page.goto(link);
  await page.click('.door button');
  await page.waitForFunction(() => window.dars?.show?.state?.lesson === 'see', null, { timeout: 8000 });
  return page;
};
for (const how of ['refused', 'hangs']) {
  const phone = await open(how);
  await teacher.waitForFunction(() => document.querySelector('[data-copy]').textContent.includes('یاسین وصله'));
  await teacher.keyboard.press('ArrowLeft');
  await phone.waitForFunction(() => window.dars.show.state.s === 1, null, { timeout: 5000 });
  await teacher.selectOption('.which', 'ways');
  await phone.locator('.panel .btn', { hasText: 'مالِ بابا' }).tap();
  await teacher.waitForFunction(() => window.dars.hub.state.learn.tags?.length === 1, null, { timeout: 5000 });
  await phone.context().close();
  await teacher.waitForFunction(() => document.querySelector('[data-copy]').textContent.includes('وصل نیست'), null, { timeout: 12000 });
  await teacher.selectOption('.which', 'see');
  console.log('ok', how);
}
const phone = await open('');
assert.equal(await phone.locator('.line.alone').isVisible(), false);
await teacher.close();
await phone.locator('.line.alone').waitFor({ state: 'visible', timeout: 9000 });
assert.deepEqual(errors, []);
console.log('RESULT=OK');
await browser.close();
server.close();
