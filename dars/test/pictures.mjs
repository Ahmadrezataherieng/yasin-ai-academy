// Pictures of single moments of "build a computer": node test/pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const c = (type, rest) => ({ type: `c.${type}`, ...rest });
const put = (...ids) => ids.map((id) => c('put', { id }));
const all = ['psu', 'board', 'cpu', 'cooler', 'ram', 'gpu', 'ssd'];
const go = (s) => ({ type: 'go', s });
const rules = (n) => Array.from({ length: n }, (_, i) => c('rule', { i }));
const moments = {
  empty: [],
  carry: [...put('psu', 'board', 'cpu')],
  hot: [...put('psu', 'board', 'cpu'), c('power')],
  beep: [...put('psu', 'board', 'cpu', 'cooler'), c('power')],
  nodisk: [...put(...all.slice(0, 6)), c('power')],
  alive: [...put(...all), c('power')],
  make: [go(1)],
  rules: [go(2), ...rules(3)],
  play: [go(2), ...rules(6), c('play'), c('claim', { by: 'x', w: 0 })],
  cut: [go(3), c('save'), c('cut')],
  saved: [go(3), c('save')],
  gift: [go(4), c('name', { text: 'پیتزاخور' }), c('play'), c('claim', { by: 'x', w: 0 }), c('done', { id: 1, score: 12 })],
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const one = async (name) => {
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  await page.goto(new URL('../index.html#solo&lesson=box', import.meta.url).href);
  await page.waitForFunction(() => window.dars);
  await page.evaluate(({ actions, name }) => {
    const { hub, show } = window.dars;
    show.loop = () => {}; // our own clock
    const s = show.stage;
    const render = s.renderer.render;
    s.renderer.render = () => {};
    const run = (n) => { for (let i = 0; i < n; i++) s.frame(0.05); };
    run(2);
    for (const a of actions) hub.dispatch(a), run(3);
    if (name === 'carry') s.carry('cooler', [-2, 1.6, 2.4]);
    if (name === 'play') s.view = { x: 0.4, score: 7, lives: 2, things: [{ n: 1, x: 0.3, y: 0.3 }, { n: 2, bad: true, x: 0.7, y: 0.5 }, { n: 3, x: 0.45, y: 0.75 }] };
    run(name === 'hot' ? 60 : 150);
    s.renderer.render = render;
    s.frame(0.001);
    for (const tag of show.tagList) {
      const p = s.labelAt(tag.dataset.id);
      tag.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    }
  }, { actions: moments[name], name });
  await page.screenshot({ path: `${out}/${name}-${w}.png`, animations: 'disabled' });
  await page.close();
};
const names = only.length ? only : Object.keys(moments);
for (let i = 0; i < names.length; i += 3) await Promise.all(names.slice(i, i + 3).map(one));
await browser.close();
console.log(errors.length ? errors.join('\n') : 'RESULT=OK pictures');
