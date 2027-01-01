// Pictures of the map, the quiz and the two pages: node test/way-pictures.mjs <folder> [names]
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] ?? '/tmp/way';
const only = process.argv.slice(3);
await mkdir(out, { recursive: true });
const got = { f: { time: 7, box: 7, bits: 7, num: 3, see: 7, ai: 7, ways: 7, fair: 7, over: 3, net: 7, eye: 7, talk: 7, paint: 7, words: 7, heat: 7, bug: 3, agent: 7, zoo: 7, safe: 7, 'lab-gates': 7, 'lab-net': 3, 'lab-draw': 1, duel: 7 }, p: {}, q: [12, 14] };
const some = { f: { time: 7, box: 7, bits: 1 }, p: {}, q: null };
const go = (s) => ({ type: 'go', s });
const load = { type: 'm.load', g: got };
const shots = {
  new: [], map: [{ type: 'm.load', g: some }], learn: [load, { type: 'm.land', i: 1 }], words: [load, { type: 'm.land', i: 2 }], lab: [load, { type: 'm.land', i: 3 }], more: [load, { type: 'm.land', i: 4 }], end: [load, { type: 'm.land', i: 5 }],
  start: [load, go(1)], pick: [load, go(1), { type: 'm.start' }], miss: [load, go(1), { type: 'm.start' }, { type: 'm.tap', i: 0 }], why: [load, go(1), { type: 'm.start' }, { type: 'm.tap', i: 1 }],
  lamps: [load, go(1), { type: 'm.start' }, { q: 5 }, { type: 'm.tap', i: 0 }, { type: 'm.tap', i: 3 }], order: [load, go(1), { type: 'm.start' }, { q: 6 }, { type: 'm.tap', i: 1 }, { type: 'm.tap', i: 3 }],
  papers: [load, go(2)], cert: [load, go(2), { type: 'm.big', id: 'cert' }], sheet: [load, go(2), { type: 'm.big', id: 'sheet' }],
};
const browser = await chromium.launch();
await Promise.all([['phone', { width: 390, height: 780 }], ['wide', { width: 1280, height: 720 }]].map(async ([name, viewport]) => {
  const page = await (await browser.newContext({ viewport })).newPage();
  page.on('pageerror', (e) => console.log(name, 'ERROR', e.message));
  await page.goto(new URL('../index.html#solo&lesson=way', import.meta.url).href);
  for (const [shot, list] of Object.entries(shots)) {
    if (only.length && !only.includes(shot)) continue;
    await page.evaluate((list) => {
      const { hub } = window.dars;
      hub.dispatch({ type: 'reset' }), hub.dispatch({ type: 'm.clear' });
      for (const a of list) {
        if (a.q) while (hub.state.m.q.i < a.q) hub.state.m.q.r = true, hub.dispatch({ type: 'm.next' });
        else hub.dispatch(a);
      }
    }, list);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${out}/${shot}-${name}.png` });
    const wide = await page.evaluate(() => { // anything outside the window?
      const p = document.querySelector('.panel');
      return [...p.querySelectorAll('h1,p,button,canvas')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1); }).map((x) => x.textContent.slice(0, 20));
    });
    if (wide.length) console.log(shot, name, 'outside:', wide.join(' | '));
  }
}));
await browser.close();
