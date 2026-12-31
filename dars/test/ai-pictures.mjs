// Pictures of "how a machine learns": node test/ai-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const b = (type, rest = {}) => ({ type: `a.${type}`, ...rest });
const go = (s) => ({ type: 'go', s });
const times = (n, x) => Array(n).fill(x);
const labels = [0, 1, 2, 0, 2, 1].map((kind, i) => b('label', { i, kind }));
const learn = (n) => [go(1), ...labels, ...times(n + 1, b('train'))];
const moments = {
  rule: [[], 2], table: [[b('rule')], 2], grandpa: [times(3, b('rule')), 2], bat: [times(5, b('rule')), 2], fox: [times(7, b('rule')), 2], loaf: [times(9, b('rule')), 2], examples: [times(10, b('rule')), 3],
  label: [[go(1)], 3], label4: [[go(1), ...labels.slice(0, 4)], 3], ready: [[go(1), ...labels], 3], exam0: [learn(0), 4], exam6: [learn(1), 4], exam540: [learn(3), 4], prank: [[...learn(3), b('prank')], 4],
  pile: [[go(2)], 3], measured: [[go(2), b('round')], 4], round1: [[go(2), ...times(2, b('round'))], 4], heaps: [[go(2), ...times(9, b('round'))], 4], named: [[go(2), ...times(9, b('round')), b('call', { k: 0 }), b('call', { k: 1 }), b('call', { k: 1 }), ...times(3, b('call', { k: 2 }))], 4], four: [[go(2), b('round'), b('heaps', { c: 4 }), ...times(12, b('round'))], 4],
  prize: [[go(3), b('turn', { d: 1 })], 2], shot: [[go(3), b('kick'), 2, b('turn', { d: 1 }), b('kick')], 2], fly: [[go(3), b('turn', { d: 1 }), b('kick')], 0.35], star: [[go(3), ...times(3, b('turn', { d: 1 })), b('kick'), b('curtain')], 3], bot: [[go(3), b('bot'), b('bot', { many: true })], 5], big: [[go(3), b('size', { i: 2 }), b('bot'), b('bot', { many: true }), b('curtain')], 5],
  draw: [[go(4)], 2], cat: [[go(4), b('sample', { id: 'cat' })], 2], house: [[go(4), b('sample', { id: 'house' })], 2], end: [[go(4), b('end')], 3],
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
