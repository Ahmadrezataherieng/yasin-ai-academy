// Pictures of the duel: node test/duel-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const say = (type, rest = {}) => ({ type: `d.${type}`, ...rest });
const go = (s) => ({ type: 'go', s });
const lock = (w, v) => say('lock', { w, v });
const skip = (n) => Array(n).fill([say('open'), say('next')]).flat();
const bell = say('go');
const add = (i, n) => Array(n).fill({ type: 'score', i, d: 1 });
const moments = {
  hello: [[], 2], warm: [[bell], 2], warmed: [[bell, lock(0, 2), lock(1, 0), say('open')], 1.2],
  q1: [[go(1)], 2], locked: [[go(1), say('dbl', { w: 0 }), lock(0, 1)], 2], both: [[go(1), lock(0, 1), lock(1, 0)], 2], open: [[go(1), lock(0, 1), lock(1, 0), say('open')], 0.8],
  long: [[go(1), ...skip(7)], 2], longwhy: [[go(1), ...skip(5), say('open')], 2], ai: [[go(2), ...skip(1)], 2], ai10: [[go(2), ...skip(9)], 2], aiwhy: [[go(2), ...skip(5), lock(0, 2), lock(1, 2), say('open')], 1],
  cards: [[go(3)], 2], used: [[go(3), say('card', { i: 4 }), say('star', { i: 3 }), say('back')], 2], card: [[go(3), say('card', { i: 4 })], 2], gold: [[go(3), say('card', { i: 0 }), say('star', { i: 2 })], 2], gold7: [[go(3), say('card', { i: 7 }), say('star', { i: 3 })], 2], gold8: [[go(3), say('card', { i: 8 }), say('star', { i: 3 })], 2],
  who: [[...add(0, 3), go(4)], 2], jump: [[...add(0, 3), go(4), say('win')], 1.3], splash: [[...add(0, 3), go(4), say('win')], 1.95], won: [[...add(0, 13), ...add(1, 9), go(4), say('win')], 3.4], tie: [[go(4), say('win')], 3.6],
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', (e) => console.log('ERR', e.message));
for (const name of only.length ? only : Object.keys(moments)) {
  const [actions, seconds] = moments[name];
  await page.evaluate(() => sessionStorage.clear()).catch(() => {});
  await page.goto('about:blank');
  // our own clock: frames only when we ask for them
  await page.goto(new URL('../index.html#solo&lesson=duel', import.meta.url).href);
  await page.waitForFunction(() => window.dars?.show.stage);
  const wide = await page.evaluate(async ({ actions, seconds }) => {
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
    for (const a of actions) {
      hub.dispatch(a);
    }
    run(seconds);
    stage.frame(0.001);
    // too much text for the space?
    const { panel } = show;
    const low = Math.max(...[...panel.children].map((x) => x.getBoundingClientRect().bottom)) - document.querySelector('.page').getBoundingClientRect().top;
    if (low > 0) return `UNDER THE BUTTONS ${Math.round(low)}`;
    return panel.scrollHeight > panel.clientHeight + 2 || panel.scrollWidth > panel.clientWidth + 2 ? `TOO MUCH TEXT ${panel.scrollHeight} > ${panel.clientHeight}` : 'ok';
  }, { actions, seconds });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${name}-${w}.png` });
  console.log(name, wide);
}
await browser.close();
