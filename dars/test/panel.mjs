// The teacher window: curtain, next step, next lesson, help, guide, nothing twice.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/panel.mjs [folder for pictures]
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
const picture = async (name) => out && (await teacher.waitForTimeout(1800), await teacher.screenshot({ path: `${out}/${name}.png` }));
await picture('1-start');

// the curtain: he sees nothing and can press nothing, the lesson goes on behind it
await teacher.selectOption('.which', 'paint');
await teacher.click('[data-hold]');
await phone.waitForSelector('.held:not([hidden])');
await teacher.selectOption('.where', '1');
await phone.waitForFunction(() => window.dars.show.state.s === 1);
assert.equal(await phone.evaluate(() => document.elementFromPoint(190, 600).closest('.held') !== null), true, 'the curtain covers everything');
await phone.evaluate(() => window.dars.link.dispatch({ type: 'p.say', i: 1 }));
await phone.waitForTimeout(500);
assert.equal((await state()).p.w, -1, 'a hidden page took a press');
await picture('2-held');
if (out) await phone.screenshot({ path: `${out}/2-phone.png` });
await teacher.click('[data-hold]');
await phone.waitForSelector('.held', { state: 'hidden' });
await picture('3-open');

// previous and next page: two arrows, off at the two ends, and his phone goes along
await teacher.selectOption('.which', 'bits');
await teacher.selectOption('.where', '0');
assert.equal(await teacher.isDisabled('[data-step="-1"]'), true);
const last = (await teacher.locator('.where option').count()) - 1;
for (let s = 1; s <= last; s++) {
  await teacher.click('[data-step="1"]');
  await phone.waitForFunction((n) => window.dars.show.state.s === n, s);
}
assert.equal(await teacher.isDisabled('[data-step="1"]'), true, 'the last page has no next one');
await teacher.click('[data-step="-1"]');
await phone.waitForFunction((n) => window.dars.show.state.s === n, last - 1);

// nothing stands there twice, on no page; the father's points are only in the duel
const names = await teacher.$$eval('.which option', (all) => all.map((o) => o.value));
for (const lesson of names) {
  await teacher.selectOption('.which', lesson);
  const pages = await teacher.locator('.where option').count();
  for (let s = 0; s < pages; s++) {
    await teacher.selectOption('.where', String(s));
    await teacher.waitForTimeout(450);
    const small = await teacher.frames()[1].evaluate(() => [...document.querySelectorAll('.panel [data-act], .panel [data-send]')].filter((b) => b.offsetWidth && !b.disabled).map((b) => b.dataset.act ?? b.dataset.send));
    const own = await teacher.$$eval('.do [data-act], .do [data-send]', (all) => all.filter((b) => b.offsetWidth).map((b) => b.dataset.act ?? b.dataset.send));
    assert.deepEqual(own.filter((x) => small.includes(x)), [], `${lesson} ${s}: twice`);
    assert.equal(await teacher.locator('.judge').isVisible(), lesson === 'duel', `${lesson}: points`);
    assert.equal(await teacher.locator('.family').count(), s === pages - 1 ? 1 : 0, `${lesson} ${s}: family`);
    const wide = await teacher.evaluate(() => [...document.querySelectorAll('.teacher button, .teacher select')].filter((b) => b.offsetWidth && !b.closest('.notes, .do')).filter((b) => { const r = b.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < 0; }).map((b) => b.textContent));
    assert.deepEqual(wide, [], `${lesson} ${s}: outside the window`);
  }
}
console.log('ok every page');

// after a click in the small copy Enter is still the green button
await teacher.selectOption('.which', 'paint');
await teacher.selectOption('.where', '1');
await teacher.frameLocator('iframe').locator('.panel [data-act]').nth(1).click();
await teacher.waitForFunction(() => window.dars.hub.state.p.w === 1);
await teacher.keyboard.press('Enter');
await teacher.waitForFunction(() => window.dars.hub.state.s === 2);

// the next lesson: asks in the middle, goes at once on the last page, and Enter never does it
await teacher.selectOption('.which', 'box');
await teacher.click('[data-leave]');
assert.equal((await state()).lesson, 'box');
await teacher.click('[data-leave]');
assert.equal((await state()).lesson, 'bits');
await teacher.selectOption('.where', '4');
await picture('4-last');
await teacher.click('[data-leave]');
assert.equal((await state()).lesson, 'num', 'from the last page one click is enough');

// help and guide
await teacher.click('[data-drawer="help"]');
await teacher.click('.drawer [data-notice]');
await phone.waitForSelector('.notice:not([hidden])');
await picture('5-help');
await teacher.click('[data-drawer="guide"]');
assert.equal(await teacher.locator('.drawer[data-for="help"]').isVisible(), false);
assert.ok((await teacher.locator('[data-guide] :is([data-text], [data-move])').count()) >= 8);
assert.equal(await teacher.locator('[data-guide] .site').count(), 5);
await picture('6-guide');
await teacher.keyboard.press('Escape');
assert.equal(await teacher.locator('.drawer:visible').count(), 0);
assert.deepEqual(errors, []);
console.log('RESULT=OK panel');
await browser.close();
server.close();
