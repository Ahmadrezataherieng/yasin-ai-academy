// Pictures of "zero and one": node test/bits-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const b = (type, rest = {}) => ({ type: `b.${type}`, ...rest });
const go = (s) => ({ type: 'go', s });
const times = (n, x) => Array(n).fill(x);
const help = (n) => times(n, b('help'));
const two = [b('third'), b('more')];
const goals = [...help(5), b('next'), ...help(5), b('next'), ...help(5), b('next')];
const name = [1, 2, 3, 4, 5].flatMap(() => [...help(6), b('send')]);
const guess = (text) => [...text].map((ch) => b('guess', { ch }));
const heart = [b('pic', { id: 'heart' }), b('rgb', { i: 2 })];
const moments = {
  one: [[], 2], full: [[b('flip', { i: 0 }), b('third')], 2], two: [two, 2], own: [[...two, b('say', { text: 'گشنمه' }), b('say', { text: 'یه جوک بگو' })], 2], five: [[...two, ...times(3, b('more'))], 2],
  pe: [[go(1)], 2], nun: [[go(1), ...goals.slice(0, -1)], 2], stuck: [[go(1), ...goals, ...help(5)], 2], ye: [[go(1), ...goals, ...help(5), b('six'), ...help(1)], 2],
  send: [[go(2), ...help(1)], 2], send3: [[go(2), ...name.slice(0, 14), ...help(3)], 2], wall: [[go(2), ...name], 2], secret: [[go(2), ...name, b('ask', { text: 'پیتزا' })], 2], wrong: [[go(2), b('ask', { text: 'پیتزا' }), ...guess('پیاا')], 2], read: [[go(2), b('ask', { text: 'پیتزا' }), ...guess('پیتزا')], 2], eight: [[go(2), b('ask', { text: 'ماشین‌حسابم' }), ...guess('ما')], 2],
  stamp: [[go(3)], 2], heart: [[go(3), ...heart], 2],
  letter: [[go(4)], 2], decode: [[go(3), ...heart, go(4), b('letter', { text: 'دوستت دارم داداش', w: 0 }), ...guess('دو')], 2], end: [[go(3), ...heart, go(4), b('letter', { text: 'دوستت دارم داداش', w: 0 }), b('open')], 2],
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
