// Pictures of the time machine lesson: node test/time-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const go = (s) => ({ type: 'go', s });
const to = (place, ...jobs) => [go(1), { type: 't.fly', to: place }, 10, ...jobs.map((v) => ({ type: 't.do', ...(typeof v === 'object' ? v : { v }) }))];
const pr = (where, who, does, cam, style = 0) => [go(2), ...Object.entries({ where, who, does, cam, style }).map(([k, i]) => ({ type: 't.pick', k, i }))];
const roll = { type: 't.film' };
const brain = [go(4), { type: 't.fill' }, { type: 't.train' }];
const moments = {
  mach: [[], 2], half: [[{ type: 't.part', id: 'dial' }], 3], ready: [['dial', 'core', 'brain', 'back'].map((id) => ({ type: 't.part', id })), 3],
  fly: [[go(1)], 3], tunnel: [[go(1), { type: 't.fly', to: 'cave' }], 4.6],
  pers: [to('pers', 'base', 'drum'), 6], persdone: [to('pers', 'base', 'drum', 'drum', 'bull'), 9], persno: [to('pers', 'bull'), 4],
  pyr: [to('pyr', 'wet', 'pull', 'pull'), 2], goat: [to('goat', 1), 5], goat2: [to('goat', 2), 5],
  cave: [to('cave', { v: 'hand', x: 0.5, y: 0.62 }, 'c1', { v: 'hand', x: 0.7, y: 0.7 }), 5],
  fog: [[go(2), { type: 't.pick', k: 'where', i: 0 }], 4], set: [pr(0, 0, 1, 0), 4],
  title: [[...pr(0, 0, 1, 0), roll], 2], year: [[...pr(0, 0, 1, 0), roll], 11], place: [[...pr(0, 0, 1, 0), roll], 17], toon: [[...pr(3, 2, 1, 0, 1), roll], 17], old: [[...pr(1, 1, 0, 1, 2), roll], 17], end: [[...pr(0, 0, 1, 0), roll], 25],
  tools: [[go(3), { type: 't.way', id: 'tools' }], 3], steps: [[go(3), { type: 't.way', id: 'steps' }], 3], make: [[go(3)], 3],
  mind: [[go(4), { type: 't.lab', i: 0, c: 0 }], 3], test: [brain, 3], ask: [[...brain, { type: 't.ask', text: 'بریم پیش فیل پشمالو' }], 3], pizza: [[...brain, { type: 't.ask', text: 'پیتزا می‌خوام' }], 3],
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', (e) => console.log('ERR', e.message));
for (const name of only.length ? only : Object.keys(moments)) {
  const [actions, seconds] = moments[name];
  await page.evaluate(() => sessionStorage.clear()).catch(() => {});
  await page.goto('about:blank');
  // our own clock: frames only when we ask for them
  await page.goto(new URL('../index.html#solo&lesson=time', import.meta.url).href);
  await page.waitForFunction(() => window.dars?.show.stage);
  const wide = await page.evaluate(({ actions, seconds }) => {
    const { hub, show } = window.dars;
    show.loop = () => {};
    const { stage } = show;
    const { renderer } = stage;
    const { render } = renderer;
    const run = (s) => {
      renderer.render = () => {};
      for (let t = 0; t < s; t += 0.05) stage.frame(0.05);
      renderer.render = render;
    };
    for (const a of actions) typeof a === 'number' ? run(a) : hub.dispatch(a);
    run(seconds);
    stage.frame(0.001);
    show.cover();
    // too much text for the space?
    const { panel } = show;
    return panel.scrollHeight > panel.clientHeight + 2 || panel.scrollWidth > panel.clientWidth + 2 ? `TOO MUCH TEXT ${panel.scrollHeight} > ${panel.clientHeight}` : 'ok';
  }, { actions, seconds });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${name}-${w}.png` });
  console.log(name, wide);
}
await browser.close();
