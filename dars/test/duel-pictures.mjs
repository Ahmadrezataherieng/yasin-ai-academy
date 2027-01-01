// Pictures of the duel: node test/duel-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const say = (type, rest = {}) => ({ type: `d.${type}`, ...rest });
const go = (s) => ({ type: 'go', s });
const tap = (w, ...list) => list.map((i) => say('tap', { w, i }));
const warm = [say('warm', { w: 0 }), say('warm', { w: 1 })];
const skip = (n) => Array(n).fill([say('start'), say('open'), say('next')]).flat();
const add = (i, n) => Array(n).fill({ type: 'score', i, d: 1 });
const mine = (i, g) => [say('ask', { i }), say('guess', { i: g }), say('on')];
const on = (s, n) => [go(s), ...skip(n), say('start'), ...warm];
const moments = {
  hello: [[], 2], pool: [[say('pool', { i: 1 })], 2],
  ready: [[go(1)], 2], lamps: [[...on(1, 0), ...tap(0, 1, 2), ...tap(1, 1)], 2], lit: [[...on(1, 0), ...tap(0, 1, 2, 4)], 1],
  pick: [[...on(1, 1), ...tap(0, 1), ...tap(1, 1, 3, 5)], 2], miss: [[...on(1, 1), ...tap(0, 1, 0)], 2], picked: [[...on(1, 1), ...tap(0, 1, 3, 5)], 1],
  order: [[...on(1, 4), ...tap(0, 1, 3)], 2], ordered: [[...on(1, 4), ...tap(0, 1, 3, 0, 2)], 1],
  label: [[...on(2, 0), ...tap(0, 1)], 2], learn: [[...on(2, 1), ...tap(0, 1)], 2], three: [[...on(2, 3), ...tap(0, 1)], 2], threewhy: [[...on(2, 3), ...tap(0, 1, 3)], 1], safe: [[...on(2, 4), ...tap(0, 0)], 2], safewhy: [[...on(2, 4), say('open')], 1],
trap: [[go(3)], 2], asked: [[go(3), say('ask', { i: 2 })], 2], fooled: [[go(3), say('ask', { i: 0 }), say('guess', { i: 0 })], 2], second: [[go(3), ...mine(0, 0)], 2], three3: [[go(3), ...mine(0, 0), ...mine(3, 1), ...mine(6, 1).slice(0, 2)], 2], full: [[go(3), ...mine(0, 0), ...mine(3, 1), ...mine(6, 1), ...mine(9, 1), ...mine(12, 2)], 1],
  wild: [[go(4)], 2], wild2: [[go(4), say('dream', { w: 0, text: 'یواش! تخم‌مرغ‌ها خوابن و ماست داره خواب می‌بینه' }), say('dream', { w: 1, text: 'باز هم تو؟ برو بخواب!' }), say('judge', { w: 0, i: 3 }), say('judge', { w: 1, i: 2 })], 2],
  cards: [[go(5)], 2], card: [[go(5), say('card', { i: 4 })], 2], gold: [[go(5), say('card', { i: 0 }), say('told'), say('reply', { i: 1 })], 2], check: [[go(5), say('card', { i: 4 }), say('told')], 2], catch: [[go(5), say('card', { i: 0 }), say('told'), say('reply', { i: 1 }), say('back'), say('card', { i: 3 }), say('told')], 2], lie: [[go(5), say('card', { i: 0 }), say('told'), say('reply', { i: 1 }), say('back'), say('card', { i: 3 })], 2], caught: [[go(5), say('card', { i: 0 }), say('told'), say('reply', { i: 1 }), say('back'), say('card', { i: 3 }), say('told'), say('reply', { i: 0 })], 2],
  who: [[...add(0, 3), go(6)], 2], splash: [[say('pool', { i: 1 }), ...add(0, 3), go(6), say('win')], 1.95], won: [[...add(0, 13), ...add(1, 9), go(3), ...Array(3).fill(mine(true, false)).flat(), go(6), say('win')], 3.4],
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
