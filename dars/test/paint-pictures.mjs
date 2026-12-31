// Pictures of "how an AI paints": node test/paint-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const say = (type, rest = {}) => ({ type: `p.${type}`, ...rest });
const go = (s) => ({ type: 'go', s });
const times = (n, x) => Array(n).fill(x);
const line = Array.from({ length: 14 }, (_, i) => [6 * 28 + 6 + i, (6 + i) * 28 + 6, (6 + i) * 28 + 19, 19 * 28 + 6 + i]).flat();
const moments = {
  riddle: [[], 2], half: [[say('wipe'), say('wipe')], 2], ice: [times(3, say('wipe')), 1], bike: [times(11, say('wipe')), 3],
  class: [[go(1), 'wait'], 2], much: [[go(1), say('snow', { i: 2 }), 'wait'], 2], none: [[go(1), say('snow', { i: 3 }), 'wait'], 2],
  empty: [[go(2)], 2], word: [[go(2), say('say', { i: 0 })], 2], busy: [[go(2), say('say', { i: 0 }), say('go'), 'wait'], 1.6], cat: [[go(2), say('say', { i: 0 }), say('go'), 'wait'], 9], once: [[go(2), say('say', { i: 0 }), say('go'), say('looks', { i: 0 }), 'wait'], 3], two: [[go(2), say('say', { i: 1 }), say('say', { i: 7 }), say('go'), 'wait'], 9], draw: [[go(2), say('say', { i: 2 }), say('ink', { d: line })], 2], both: [[go(2), say('say', { i: 2 }), say('ink', { d: line }), say('go'), 'wait'], 9],
  film: [[go(3)], 2.4], jump: [[go(3), say('speed', { i: 2 })], 2], cream: [[go(3), say('speed', { i: 3 }), say('same', { v: true }), say('film', { i: 1 })], 2.3],
  hunt: [[go(4)], 2], found: [[go(4), ...[0, 1, 2, 3].map((i) => say('spot', { i }))], 2], tv: [[go(4), say('quiz')], 2], phone: [[go(4), say('quiz'), say('vote', { v: 0 }), say('quiz')], 2], photo: [[go(4), ...times(2, [say('quiz'), say('vote', { v: 0 })]).flat(), say('quiz')], 2], nosy: [[go(4), ...times(3, [say('quiz'), say('vote', { v: 0 })]).flat(), say('quiz')], 2], home: [[go(4), ...times(4, [say('quiz'), say('vote', { v: 0 })]).flat(), say('quiz')], 2], why: [[go(4), ...times(2, [say('quiz'), say('vote', { v: 0 })]).flat()], 2], end: [[go(4), ...times(5, [say('quiz'), say('vote', { v: 0 })]).flat(), say('quiz')], 2],
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', (e) => console.log('ERR', e.message));
for (const name of only.length ? only : Object.keys(moments)) {
  const [actions, seconds] = moments[name];
  await page.evaluate(() => sessionStorage.clear()).catch(() => {});
  await page.goto('about:blank');
  // our own clock: frames only when we ask for them
  await page.goto(new URL('../index.html#solo&lesson=paint', import.meta.url).href);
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
      if (a !== 'wait') hub.dispatch(a);
      else { // until the painter in its own thread has finished
        await new Promise((r) => setTimeout(r, 100));
        while (stage.painter.busy) await new Promise((r) => setTimeout(r, 50));
      }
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
