// Pictures of "zero and one": node test/bits-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const b = (type, rest = {}) => ({ type: `b.${type}`, ...rest });
const go = (s) => ({ type: 'go', s });
const times = (n, x) => Array(n).fill(x);
const solve = [b('help'), b('help'), b('help'), b('help'), b('next')];
const cards = [0, 1, 2, 3, 4].map((k) => b('say', { k, on: k !== 2 }));
const moments = {
  one: [[], 2], oneon: [[b('flip', { i: 0 })], 2], two: [[b('more'), b('flip', { i: 1 })], 2], four: [[...times(3, b('more')), b('flip', { i: 1 })], 2], byte: [[...times(7, b('more')), b('flip', { i: 6 }), b('flip', { i: 1 })], 2],
  goal: [[go(1)], 2], over: [[go(1), ...solve, ...solve, b('flip', { i: 3 }), b('flip', { i: 2 }), b('flip', { i: 1 })], 2], hundred: [[go(1), ...times(4, solve).flat(), ...solve.slice(0, 4)], 2], free: [[go(1), ...times(5, solve).flat(), ...times(5, b('plus'))], 2], spill: [[go(1), ...times(5, solve).flat(), b('all', { on: true }), b('plus')], 2],
  trick: [[go(2)], 2], card: [[go(2), b('trick'), cards[0]], 2], found: [[go(2), b('trick'), ...cards], 2], secret: [[go(2), b('trick'), ...cards, b('secret')], 2],
  char: [[go(3)], 2], y: [[go(3), b('key', { ch: 'Y' })], 2], yasin: [[go(3), b('word', { text: 'YASIN' })], 2], fa: [[go(3), b('word', { text: 'یاسین' })], 2],
  pic: [[go(4)], 2], smile: [[go(4), b('pic', { id: 'smile' })], 2], heart: [[go(4), b('pic', { id: 'heart' }), b('rgb', { i: 2 })], 2], cat: [[go(4), b('pic', { id: 'cat' }), b('rgb', { i: 4 })], 2], end: [[go(4), b('pic', { id: 'cat' }), b('end')], 2],
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', (e) => console.log('ERR', e.message));
for (const name of only.length ? only : Object.keys(moments)) {
  const [actions, seconds] = moments[name];
  await page.evaluate(() => sessionStorage.clear()).catch(() => {});
  await page.goto('about:blank');
  // our own clock: frames only when we ask for them
  await page.goto(new URL('../index.html#solo&lesson=bits', import.meta.url).href);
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
