// Pictures of single moments: node test/pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const hops = (n) => Array.from({ length: n }, () => ({ type: 'hop' }));
const moments = {
  parts: [[{ type: 'go', s: 1 }], 300],
  known: [[{ type: 'go', s: 1 }, { type: 'pick', id: 'ram' }, { type: 'back' }, { type: 'pick', id: 'gpu' }, { type: 'back' }], 300],
  cooler: [[{ type: 'go', s: 1 }, { type: 'pick', id: 'ram' }, { type: 'back' }, { type: 'pick', id: 'gpu' }, { type: 'back' }, { type: 'pick', id: 'cooler' }], 300],
  desk: [[{ type: 'go', s: 2 }], 300],
  t0: [[{ type: 'go', s: 2 }, { type: 'key', ch: 'ی', slow: true }], 3],
  t1: [[{ type: 'go', s: 2 }, { type: 'key', ch: 'ی', slow: true }, ...hops(1)], 3],
  t2: [[{ type: 'go', s: 2 }, { type: 'key', ch: 'ی', slow: true }, ...hops(2)], 3],
  t3: [[{ type: 'go', s: 2 }, { type: 'key', ch: 'ی', slow: true }, ...hops(3)], 3],
  t4: [[{ type: 'go', s: 2 }, { type: 'key', ch: 'ی', slow: true }, ...hops(4)], 3],
  t5: [[{ type: 'go', s: 2 }, { type: 'key', ch: 'ی', slow: true }, ...hops(5)], 3],
  judge: [[{ type: 'open' }, { type: 'score', i: 0, d: 1 }, { type: 'notice', text: 'صدام قطع شد، یه لحظه صبر کن' }], 300],
  saved: [[{ type: 'go', s: 3 }, { type: 'save' }], 300],
  cut: [[{ type: 'go', s: 3 }, { type: 'save' }, { type: 'cut' }], 300],
  race: [[{ type: 'go', s: 4 }, { type: 'raceStart', seed: 5, rate: 9e8 }], 300],
  end: [[{ type: 'go', s: 4 }, { type: 'raceStart', seed: 5, rate: 9e8 }, { type: 'answer', i: 0, c: 1 }, { type: 'raceEnd', id: 1 }], 300],
  twist: [[{ type: 'go', s: 4 }, { type: 'raceStart', seed: 5, rate: 9e8 }, { type: 'raceEnd', id: 1 }, { type: 'twist' }], 300],
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', (e) => console.log('ERR', e.message));
for (const name of only.length ? only : Object.keys(moments)) {
  const [actions, seconds] = moments[name];
  await page.goto('about:blank');
  // our own clock: frames only when we ask for them
  await page.goto(new URL('../index.html#solo', import.meta.url).href);
  await page.waitForFunction(() => window.dars);
  await page.evaluate(({ actions, seconds }) => {
    const { hub, show } = window.dars;
    show.loop = () => {};
    const s = show.stage;
    const render = s.renderer.render;
    s.renderer.render = () => {};
    s.frame(0.02);
    for (const a of actions) {
      hub.dispatch(a);
      if (seconds === 300) for (let i = 0; i < 60; i++) s.frame(0.1);
    }
    for (let t = 0; t < Math.min(seconds, 6 + seconds * (seconds < 300)); t += 0.05) s.frame(0.05);
    s.renderer.render = render;
    s.frame(0.001);
    if (!show.tags.hidden) for (const tag of show.tagList) {
      const p = s.labelAt(tag.dataset.id);
      tag.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    }
  }, { actions, seconds });
  await page.screenshot({ path: `${out}/${name}-${w}.png`, animations: 'disabled' });
}
await browser.close();
