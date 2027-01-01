// The talk button covers no button and no text on any page of any lesson.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/voice-places.mjs [folder for pictures]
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
const browser = await chromium.launch({ args: ['--disable-3d-apis'] });
const errors = [];
const laptop = await browser.newContext({ viewport: { width: 1366, height: 768 } });
await laptop.addInitScript(() => (window.DARS_AI = '/no-ai'));
const teacher = await laptop.newPage();
teacher.on('pageerror', (e) => errors.push(e.message));
await teacher.goto(`${base}#teacher&relay=${process.env.RELAY ?? 'http://127.0.0.1:8787'}`);
await teacher.waitForFunction(() => window.dars?.hub.link && window.dars.hub.line.ws.readyState === 1);
const link = `${base}#${(await teacher.evaluate(() => window.dars.hub.link)).split('#')[1]}`;
const open = async (blocked) => {
  const p = await (await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true })).newPage();
  p.setDefaultTimeout(12000);
  p.on('pageerror', (e) => errors.push(e.message));
  if (blocked) await p.addInitScript(() => { window.WebSocket = class { constructor() { this.readyState = 3; setTimeout(() => this.onclose?.({ code: 1006 }), 50); } close() {} }; });
  await p.goto(link);
  await p.click('.door button');
  await p.waitForFunction(() => window.dars?.show?.state);
  return p;
};
const picture = async (p, name) => out && p.screenshot({ path: `${out}/${name}.png` });
const phone = await open();

await teacher.evaluate(() => window.dars.hub.state.turn || window.dars.hub.dispatch({ type: 'turn' }));
const lessons = await teacher.locator('.which option').evaluateAll((l) => l.map((o) => o.value));
const hidden = [];
await phone.evaluate(() => document.fullscreenElement && document.exitFullscreen()); // a full screen cannot change its size
for (const lesson of lessons) {
  await teacher.evaluate((id) => window.dars.hub.dispatch({ type: 'lesson', id }), lesson);
  const pages = await teacher.locator('.where option').count();
  for (let s = 0; s < pages; s++) {
    await teacher.evaluate((n) => window.dars.hub.dispatch({ type: 'go', s: n }), s);
    await phone.waitForFunction(([l, n]) => window.dars.show.state.lesson === l && window.dars.show.state.s === n, [lesson, s]);
    for (const [width, height] of [[360, 640], [390, 780], [740, 360]]) {
      await phone.setViewportSize({ width, height });
      await phone.waitForTimeout(60);
      const bad = await phone.evaluate(() => {
        for (const x of document.getAnimations()) try { x.finish(); } catch {} // where everything comes to rest
        document.querySelector('#app').classList.remove('flat'); // the places as with the 3D picture, which this browser does not draw
        document.querySelector('.talk .again').hidden = false; // the widest it gets
        const a = document.querySelector('.talk .row').getBoundingClientRect();
        return [...document.querySelectorAll('#app :is(button, input, a, label, [data-act], .panel p, .panel h1, .page b)')].filter((b) => {
          if (!b.offsetWidth || b.closest('.held')) return false;
          const words = document.createRange(); // of a card only its words count, not its empty corner
          words.selectNodeContents(b);
          return [...(b.matches('p, h1') ? words.getClientRects() : [b.getBoundingClientRect()])].some((r) => r.left < a.right - 1 && r.right > a.left + 1 && r.top < a.bottom - 1 && r.bottom > a.top + 1);
        }).map((b) => `${b.tagName}.${b.className} ${b.textContent.trim().slice(0, 30)}`);
      });
      if (bad.length) hidden.push(`${lesson} ${s} ${width}x${height}: ${bad.join(' | ')}`), out && (await picture(phone, `under-${lesson}-${s}-${width}`));
    }
  }
}
console.log(hidden.join('\n'));
assert.deepEqual(hidden, []);
assert.deepEqual(errors, []);
console.log('RESULT=OK voice places');
await browser.close();
server.close();
