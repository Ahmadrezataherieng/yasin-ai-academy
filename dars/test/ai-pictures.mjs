// Pictures of "his own AI": node test/ai-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const b = (type, rest = {}) => ({ type: `a.${type}`, ...rest });
const go = (s) => ({ type: 'go', s });
const times = (n, x) => Array(n).fill(x);
const own = [0, 1, 3].flatMap((i) => [b('power', { i }), b('sample'), b('keep')]);
const taught = [...own, go(1), b('train'), 6];
const smart = [...taught, go(2), b('sample', { id: 'strange' }), b('tell', { k: 3 }), b('box'), b('train'), 6];
const fight = [...smart, go(3), b('go', { w: 0 })];
const moments = {
  power: [[], 2], empty: [[b('power', { i: 0 })], 2], first: [own.slice(0, 2), 2], second: [own.slice(0, 5), 2], third: [own.slice(0, 6), 2], three: [own, 3], blank: [[...own, b('sample')], 2],
  school: [[...own, go(1)], 3], learn: [[...own, go(1), b('train')], 1.9], test: [taught, 1], known: [[...taught, b('sample')], 2], right: [[...taught, b('sample'), b('tell', { k: 1 })], 2],
  trick: [[...taught, go(2)], 2], odd: [[...taught, go(2), b('sample', { id: 'odd' })], 2], house: [[...taught, go(2), b('sample', { id: 'strange' })], 2], box: [smart.slice(0, -3), 2], boxed: [smart.slice(0, -2), 2], none: [[...smart, b('sample', { id: 'strange' })], 2],
  gate: [[...smart, go(3)], 2], monster: [fight, 7], aim: [[...fight, 6, b('sample')], 1], zap: [[...fight, 7, b('sample'), { type: 'cast' }], 0.3], burst: [[...fight, 7, b('sample'), { type: 'cast' }], 0.55], flee: [[...fight, 7, b('sample'), { type: 'cast' }], 0.9], over: [[...fight, ...times(6, [3, b('sample'), { type: 'cast' }]).flat()], 3],
  gift: [[...smart, go(4)], 2], ways: [[...smart, go(4), b('end')], 2],
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', (e) => console.log('ERR', e.message));
for (const name of only.length ? only : Object.keys(moments)) {
  const [actions, seconds] = moments[name];
  await page.evaluate(() => sessionStorage.clear()).catch(() => {});
  await page.goto('about:blank');
  // our own clock: frames only when we ask for them
  await page.goto(new URL('../index.html#solo&lesson=ai', import.meta.url).href);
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
    for (const a of actions) typeof a === 'number' ? run(a) : hub.dispatch(a.type === 'cast' ? { type: 'a.cast', id: hub.state.a.g.id, n: hub.state.a.g.n } : a);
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
