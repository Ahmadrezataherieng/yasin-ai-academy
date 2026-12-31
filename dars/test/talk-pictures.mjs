// Pictures of "how an AI talks": node test/talk-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const say = (type, rest = {}) => ({ type: `w.${type}`, ...rest });
const go = (s) => ({ type: 'go', s });
const times = (n, x) => Array(n).fill(x);
const own = say('own', { text: 'یاسین عاشق پیتزای داداشه' });
const moments = {
  tale: [[], 3], ball: [[say('open')], 3], fridge: [times(4, say('open')), 3], ends: [times(5, say('open')), 3],
  book: [[go(1)], 3], six: [[go(1), say('read')], 3], all: [[go(1), ...times(3, say('read'))], 3], cat: [[go(1), ...times(3, say('read')), say('watch', { i: 3 })], 3], own: [[go(1), own], 3],
  story: [[go(2)], 3], word: [[go(2), say('next')], 2], fly: [[go(2), 2, say('next')], 0.75], busy: [[go(2), 1, say('run')], 3.2], fish: [[go(2), say('run')], 12], fresh: [[go(2), say('mem', { i: 2 }), say('run')], 12], wild: [[go(2), say('mem', { i: 2 }), say('heat', { i: 2 }), say('run')], 14],
  letters: [[go(3)], 3], glue: [[go(3), say('glue', { n: 16 })], 3], tokens: [[go(3), say('glue', { n: 90 })], 3], short: [[go(3), say('glue', { n: 90 }), say('text', { text: 'Erdbeere' })], 3],
  ask: [[go(4)], 3], moon: [[go(4), say('ask', { text: 'ماه' })], 3], quiz: [[go(4), say('quiz')], 3], quiz4: [[go(4), ...times(3, [say('quiz'), say('vote', { v: true })]).flat(), say('quiz')], 3], vote: [[go(4), say('quiz'), say('vote', { v: true })], 3], china: [[go(4), ...times(2, [say('quiz'), say('vote', { v: true })]).flat()], 3], end: [[go(4), ...times(4, [say('quiz'), say('vote', { v: true })]).flat(), say('quiz')], 3],
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', (e) => console.log('ERR', e.message));
for (const name of only.length ? only : Object.keys(moments)) {
  const [actions, seconds] = moments[name];
  await page.evaluate(() => sessionStorage.clear()).catch(() => {});
  await page.goto('about:blank');
  // our own clock: frames only when we ask for them
  await page.goto(new URL('../index.html#solo&lesson=talk', import.meta.url).href);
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
