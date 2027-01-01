// The bright look and the small faults of 1.1.2027: node test/bright.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const file = new URL('../index.html', import.meta.url).href;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const open = async (w, h) => {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/dars\.ahmadreza\.de/, (r) => r.abort());
  return page;
};
const light = (rgb) => rgb.map((x) => x / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0);

// another address in a tab that is open already is another page
const page = await open(1366, 768);
await page.goto(`${file}#solo&lesson=bits`);
for (const lesson of ['time', 'duel', 'bits']) {
  await page.evaluate((l) => (location.hash = `#solo&lesson=${l}`), lesson);
  await page.waitForFunction((l) => document.querySelector('.show')?.dataset.lesson === l && window.dars, lesson);
}
await page.evaluate(() => (location.hash = '#nameh'));
await page.waitForSelector('.nameh');

// every lesson: a light page, and words that stand out on it
for (const lesson of ['time', 'box', 'bits', 'ai', 'talk', 'paint', 'duel']) {
  await page.evaluate((l) => (location.hash = `#solo&lesson=${l}`), lesson);
  await page.waitForFunction((l) => document.querySelector('.show')?.dataset.lesson === l && document.querySelector('.panel h1'), lesson);
  const { pane, words } = await page.evaluate(() => {
    const g = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    const rgb = (c) => ((g.fillStyle = c), g.fillRect(0, 0, 1, 1), [...g.getImageData(0, 0, 1, 1).data].slice(0, 3));
    const show = document.querySelector('.show');
    return { pane: rgb(getComputedStyle(show).getPropertyValue('--pane')), words: [...document.querySelectorAll('.panel > :is(h1, p)')].map((e) => [e.textContent, rgb(getComputedStyle(e).color)]) };
  });
  assert(light(pane) > 0.85, `${lesson}: the page is not bright`);
  for (const [text, c] of words) assert((light(pane) + 0.05) / (light(c) + 0.05) >= 4.5, `${lesson}: too pale: ${text}`);
}

// the small copy in the teacher window: no field or button is cut off
await page.goto('about:blank');
await page.goto(`${file}#teacher`);
const copy = async () => page.frames().find((f) => f.url().includes('#preview'));
for (const lesson of ['time', 'talk', 'paint', 'box', 'bits', 'duel']) {
  await page.evaluate((l) => window.dars.hub.dispatch({ type: 'lesson', id: l }), lesson);
  await page.waitForTimeout(900);
  const screens = await page.evaluate(() => [0, 1, 2, 3, 4]);
  for (const s of screens) {
    await page.evaluate((x) => window.dars.hub.dispatch({ type: 'go', s: x }), s);
    await page.waitForTimeout(250);
    const cut = await (await copy()).evaluate(() => {
      const box = document.querySelector('.panel').getBoundingClientRect();
      return [...document.querySelectorAll('.panel :is(input:not([hidden]), .btn)')].filter((e) => e.offsetWidth).filter((e) => {
        const r = e.getBoundingClientRect();
        return r.left < box.left - 1 || r.right > box.right + 1 || r.bottom > innerHeight + 1 || r.top < 0;
      }).map((e) => e.textContent || e.placeholder);
    });
    assert.deepEqual(cut, [], `${lesson} ${s}: cut off in the small copy`);
  }
}

// the first page can be scrolled to its first button on a phone
const phone = await open(390, 700);
await phone.goto(file);
await phone.waitForSelector('.door button');
const top = await phone.evaluate(() => (document.querySelector('.door').scrollTo(0, 0), document.querySelector('.door h1').getBoundingClientRect().top));
assert(top >= 0, 'the top of the first page cannot be reached');
assert.deepEqual(errors, []);
await browser.close();
console.log('RESULT=OK');
