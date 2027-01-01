// Pictures of "the numbers of the computer": node test/num-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const n = (type, rest = {}) => ({ type: `n.${type}`, ...rest });
const go = (s) => ({ type: 'go', s });
const times = (k, x) => Array(k).fill(x);
const grown = [n('ask'), n('try', { v: 2 }), n('keep'), n('try', { v: 4 }), n('keep')];
const done = [...times(4, n('help')), n('next')];
const colour = [go(5), n('dice'), n('dice')];
const moments = {
  one: [[], 2], ask: [[n('ask')], 2], hole: [[n('ask'), n('try', { v: 3 })], 2], big: [[...grown, n('try', { v: 9 })], 2], grown: [[...grown, n('try', { v: 8 }), n('keep')], 2],
  ten: [[go(1), ...times(10, n('plus'))], 2], ten16: [[go(1), ...times(6, n('jump'))], 2],
  scale: [[go(2), n('flip', { i: 1 })], 3], heavy: [[go(2), ...done, n('flip', { i: 3 }), n('flip', { i: 0 })], 3], level: [[go(2), ...done, ...done, ...done.slice(0, -1)], 3],
  make: [[go(3), ...done, n('flip', { i: 3 })], 2], hundred: [[go(3), ...done, ...done, ...times(3, n('help'))], 2], own: [[go(3), ...done, ...done, ...done], 2],
  byte: [[go(4), n('flip', { i: 5 })], 2], full: [[go(4), n('all')], 2], boom: [[go(4), n('all'), n('plus')], 2],
  color: [colour, 2], paper: [[go(6)], 2], fold3: [[go(6), ...times(3, n('fold'))], 3], fold7: [[go(6), ...times(7, n('fold'))], 3], tower: [[go(6), ...times(5, n('rise'))], 4], moon: [[go(6), ...times(8, n('rise'))], 5],
  phone: [[go(7)], 2], real: [[go(7), n('pick', { i: 1 })], 2], fake: [[go(7), n('pick', { i: 2 })], 2], shelf: [[go(7), n('pick', { i: 2 }), n('next'), n('pick', { i: 1 }), n('next')], 2],
  bit: [[go(8)], 2], byteunit: [[go(8), n('up')], 2], kilo: [[go(8), ...times(2, n('up'))], 5], zoom: [[go(8), ...times(2, n('up')), 4, n('up')], 0.25], tera: [[go(8), ...times(5, n('up'))], 5],
  badge: [[...colour, go(9)], 2], card: [[...colour, go(9), n('id', { text: '۲۰۲' })], 2],
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', (e) => console.log('ERR', e.message));
for (const name of only.length ? only : Object.keys(moments)) {
  const [actions, seconds] = moments[name];
  await page.evaluate(() => sessionStorage.clear()).catch(() => {});
  await page.goto('about:blank');
  // our own clock: frames only when we ask for them
  await page.goto(new URL('../index.html#solo&lesson=num', import.meta.url).href);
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
    // too much text for the space?
    const { panel } = show;
    return panel.scrollHeight > panel.clientHeight + 2 || panel.scrollWidth > panel.clientWidth + 2 ? `TOO MUCH TEXT ${panel.scrollHeight} > ${panel.clientHeight}` : 'ok';
  }, { actions, seconds });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${name}-${w}.png` });
  console.log(name, wide);
}
await browser.close();
