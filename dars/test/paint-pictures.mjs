// Pictures of the strange newspaper: node test/paint-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const say = (type, rest = {}) => ({ type: `p.${type}`, ...rest });
const go = (s) => ({ type: 'go', s });
const wipes = (n) => Array(n).fill(say('wipe'));
const words = ['bd', 'ad', 'nm'].map((x) => say(x));
const sun = [say('ink', { d: 'WGaHeNeVaZWaQYMUMOQIWG', n: true }), say('ink', { d: 'W4W8', n: true }), say('ink', { d: 'mOtO', n: true }), say('ink', { d: 'WiWp', n: true }), say('ink', { d: '8OFO', n: true }), say('ink', { d: 'RMRO', n: true }), say('ink', { d: 'aMaO', n: true })];
const made = [go(2), ...words, say('ok'), say('own')];
const paper = [...made, 'rest', go(3), say('pl'), say('dd'), say('own')];
const moments = {
  blank: [[], 1], drawn: [sun, 1], under: [[...sun, say('hide')], 1], half: [[...sun, say('hide'), ...wipes(1)], 1], nearly: [[...sun, say('hide'), ...wipes(2)], 1], solved: [[...sun, say('hide'), ...wipes(3)], 2], ready: [[say('hide'), ...wipes(3)], 2],
  trick: [[go(1)], 1], busy: [[go(1), say('say', { i: 0 }), 'wait'], 1.6], cat: [[go(1), say('say', { i: 0 }), 'wait'], 9], ice: [[go(1), say('say', { i: 4 }), say('say', { i: 4 }), 'wait'], 9],
  ask: [[go(2)], 1], extra: [[go(2), say('bd')], 1], name: [[go(2), ...words.slice(0, 2)], 1], sheet: [[go(2), ...words], 1], go: [[go(2), ...words, say('ok')], 1],
  wait: [[say('ai', { on: true }), go(2), ...words, say('ok'), say('paint')], 2], fail: [[say('ai', { on: true }), go(2), ...words, say('ok'), say('paint'), say('fail', { why: 'ai' })], 2], coming: [made, 1.9], own: [made, 6],
  place: [[...made, go(3)], 5], deed: [[...made, go(3), say('pl')], 5], shoot: [[...made, go(3), say('pl'), say('dd')], 5], fly: [paper, 0.35], page: [paper, 3],
  news1: [[go(4)], 2], news2: [[go(4), say('vote', { v: false }), say('next'), say('src')], 2], news3: [[go(4), ...[0, 1].flatMap(() => [say('vote', { v: true }), say('next')]), say('vote', { v: true })], 2], three: [[go(4), ...[0, 1, 2].flatMap(() => [say('vote', { v: true }), say('next')])], 2],
  stamp: [[...paper, go(5)], 2], hit: [[...paper, go(5), 'rest', say('stamp')], 0.2], done: [[...paper, go(5), 'rest', say('stamp')], 2],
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
      if (a === 'rest') run(4);
      else if (a !== 'wait') hub.dispatch(a);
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
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/${name}-${w}.png` });
  console.log(name, wide);
}
await browser.close();
