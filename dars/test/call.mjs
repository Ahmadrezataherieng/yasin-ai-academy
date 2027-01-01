// The help button: arrives, is seen, works behind the curtain, with «only watch» and without sockets, rings once, covers no button.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/call.mjs [folder for pictures]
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
const ask = async (p, what) => (await p.tap('.ask-help'), await p.tap(`[data-call="${what}"]`));
const says = (p, text) => p.waitForFunction((t) => document.querySelector('.sos p').textContent.includes(t) && !document.querySelector('.sos p').hidden, text);
const rings = (n) => teacher.waitForFunction((k) => document.querySelectorAll('.calls:not([hidden]) li').length === k, n);
const picture = async (p, name) => out && p.screenshot({ path: `${out}/${name}.png` });

const phone = await open();
// 1. there and back, and the lesson does not move
const before = await teacher.evaluate(() => JSON.stringify(window.dars.hub.state));
await phone.tap('.ask-help');
await picture(phone, '1-phone-choices');
await phone.tap('[data-call="sound"]');
await rings(1);
await says(phone, 'رسید');
await picture(phone, '2-phone-there');
assert.match(await teacher.textContent('.calls'), /صدات رو ندارم.*همین الان/s);
assert.match(await teacher.title(), /صدات رو ندارم/);
await ask(phone, 'sound');
await teacher.waitForFunction(() => document.querySelector('.calls li em').textContent.includes('۲ بار'));
await ask(phone, 'again');
await rings(2);
await picture(teacher, '3-teacher');
await teacher.click('[data-write]');
assert.equal(await teacher.isVisible('.message input'), true);
await picture(teacher, '4-teacher-write');
await teacher.keyboard.press('Escape');
await teacher.reload(); // a call that nobody has seen outlives a reload
await rings(2);
await teacher.waitForFunction(() => window.dars.hub.line?.ws.readyState === 1);
await teacher.click('[data-seen]');
await rings(0);
await says(phone, 'دید');
assert.doesNotMatch(await teacher.title(), /🔔/);
assert.equal(await teacher.evaluate(() => JSON.stringify(window.dars.hub.state)), before);
console.log('ok there and back');

// 2. only watch, and behind the curtain
await teacher.evaluate(() => { const { hub } = window.dars; if (hub.state.turn) hub.dispatch({ type: 'turn' }); hub.dispatch({ type: 'hold' }); });
await phone.waitForSelector('.held:not([hidden])');
assert.equal(await phone.evaluate(() => window.dars.show.state.turn), false);
await ask(phone, 'stuck');
await rings(1);
await picture(phone, '5-phone-curtain');
await teacher.click('[data-seen]');
await says(phone, 'دید');
await teacher.evaluate(() => window.dars.hub.dispatch({ type: 'hold' }));
console.log('ok curtain');

// 3. a phone that has no sockets
const slow = await open(true);
await ask(slow, 'wait');
await rings(1);
await says(slow, 'رسید');
await teacher.click('[data-seen]');
await says(slow, 'دید');
// the answer gets lost once: it repeats itself and rings once
await slow.route('**/say?*', (r) => r.abort());
await ask(slow, 'other');
await slow.waitForTimeout(1500);
await rings(0);
await slow.unroute('**/say?*');
await rings(1);
await says(slow, 'رسید');
assert.equal(await teacher.evaluate(() => window.dars.hub.calls.open[0].n), 1);
await teacher.click('[data-seen]');
await slow.context().close();
console.log('ok slow line');

// 4. no button of any page lies under it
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
        document.querySelector('#app').classList.remove('flat'); // the places as with the 3D picture, which this browser does not draw
        const a = document.querySelector('.ask-help').getBoundingClientRect();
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
console.log('RESULT=OK call');
await browser.close();
server.close();
