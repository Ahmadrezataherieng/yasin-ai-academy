// The bar that says that Yasin does not see the page: every case with a teacher of its own, all at the same time (40 s).
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/lost.mjs [folder for pictures]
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
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

async function call() {
  const laptop = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await laptop.addInitScript(() => (window.DARS_AI = '/no-ai'));
  const teacher = await laptop.newPage();
  teacher.setDefaultTimeout(25000);
  teacher.on('pageerror', (e) => errors.push(e.message));
  await teacher.goto(`${base}#teacher&relay=${process.env.RELAY ?? 'http://127.0.0.1:8787'}`);
  await teacher.waitForFunction(() => window.dars?.hub.link && window.dars.hub.line.ws.readyState === 1);
  await teacher.evaluate(() => { // every word the bar has ever said
    window.said = [];
    const bar = document.querySelector('.lost');
    new MutationObserver(() => !bar.hidden && window.said.at(-1) !== bar.dataset.kind && window.said.push(bar.dataset.kind)).observe(bar, { attributes: true, childList: true });
  });
  const link = `${base}#${(await teacher.evaluate(() => window.dars.hub.link)).split('#')[1]}`;
  const join = async (blocked, context) => {
    context ??= await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
    const p = await context.newPage();
    p.on('pageerror', (e) => errors.push(e.message));
    if (blocked) await p.addInitScript(() => { window.WebSocket = class { constructor() { this.readyState = 3; setTimeout(() => this.onclose?.({ code: 1006 }), 50); } close() {} }; });
    await p.goto(link);
    await p.click('.door button');
    await p.waitForFunction(() => window.dars?.show?.state);
    await p.touchscreen.tap(190, 20);
    return p;
  };
  const bar = (kind) => teacher.waitForFunction((k) => { const b = document.querySelector('.lost'); return k ? !b.hidden && b.dataset.kind === k : b.hidden; }, kind);
  const said = () => teacher.evaluate(() => window.said.join(' '));
  return { laptop, teacher, join, bar, said };
}

const cases = {
  async 'gone, back, and a reload is no alarm'() {
    const { teacher, join, bar, said } = await call();
    await wait(7); // nobody there yet: silence
    assert.equal(await said(), '');
    const phone = await join();
    await phone.reload();
    await phone.waitForFunction(() => window.dars?.show?.state);
    await wait(7);
    assert.equal(await said(), '');
    const home = phone.context();
    await phone.close();
    await bar('gone');
    assert.match(await teacher.title(), /یاسین قطع شده/);
    if (out) await teacher.screenshot({ path: `${out}/gone.png` });
    await join(false, home);
    await bar('back');
    if (out) await teacher.screenshot({ path: `${out}/back.png` });
    await bar('');
    assert.equal(await said(), 'gone back');
    assert.doesNotMatch(await teacher.title(), /⚠️/);
  },
  async 'a second device comes and goes'() {
    const { teacher, join, bar, said } = await call();
    const phone = await join();
    const tv = await join();
    for (let i = 0; i < 4; i++) await phone.touchscreen.tap(190, 20);
    await phone.evaluate(() => window.dars.link.beat());
    await wait(1);
    await tv.context().close();
    await wait(18);
    assert.equal(await said(), '');
    await phone.close();
    await bar('gone');
    await teacher.click('[data-known]');
    await bar('');
    await wait(6);
    assert.equal(await said(), 'gone');
  },
  async 'slow line, and the same sign on both'() {
    const { teacher, join, bar, said } = await call();
    const phone = await join(true);
    for (let i = 0; i < 5; i++) {
      await teacher.evaluate((n) => window.dars.hub.dispatch({ type: 'go', s: n % 2 }), i);
      await wait(4);
      assert.equal(await phone.textContent('.page .sign'), await teacher.textContent('.gate .sign b'));
    }
    if (out) await phone.screenshot({ path: `${out}/phone.png` });
    assert.equal(await said(), '');
    await phone.context().close();
    await bar('gone');
  },
  async 'his own line'() {
    const { laptop, teacher, join, bar, said } = await call();
    await join();
    await wait(1);
    await laptop.setOffline(true);
    await wait(3);
    await laptop.setOffline(false); // a flicker
    await wait(4);
    assert.equal(await said(), '');
    await laptop.setOffline(true);
    await bar('mine');
    if (out) await teacher.screenshot({ path: `${out}/mine.png` });
    await laptop.setOffline(false);
    await bar('back');
    await bar('');
    assert.equal(await said(), 'mine back');
  },
  async 'another app, and an old page'() {
    const { teacher, join, bar, said } = await call();
    const phone = await join();
    const hide = (v) => phone.evaluate((x) => { Object.defineProperty(document, 'visibilityState', { value: x, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);
    await hide('hidden');
    await bar('away');
    await hide('visible');
    await bar('back');
    await bar('');
    await phone.evaluate(() => { const { link } = window.dars; link.keep = link.take; link.take = (m) => m.k !== 'state' && link.keep(m); });
    await teacher.evaluate(() => window.dars.hub.dispatch({ type: 'lesson', id: 'bits' }));
    await bar('late');
    if (out) await teacher.screenshot({ path: `${out}/late.png` });
    await phone.evaluate(() => { window.dars.link.take = window.dars.link.keep; });
    await teacher.evaluate(() => window.dars.hub.dispatch({ type: 'go', s: 1 }));
    await bar('back');
    assert.equal(await said(), 'away back late back');
  },
};
const results = await Promise.allSettled(Object.entries(cases).map(async ([name, run]) => (await run(), console.log('ok', name))));
results.forEach((r, i) => r.reason && console.log('FAIL', Object.keys(cases)[i], r.reason));
assert.deepEqual(errors, []);
assert.ok(results.every((r) => r.status === 'fulfilled'));
console.log('RESULT=OK lost');
await browser.close();
server.close();
