// Pictures of "how an AI talks": node test/talk-pictures.mjs <folder> <width> <height> [names…]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const say = (type, rest = {}) => ({ type: `w.${type}`, ...rest });
const go = (s) => ({ type: 'go', s });
const times = (n, x) => Array(n).fill(x);
const write = ['مامان', 'بازار', 'سبزی خرید', 'بابا', 'دانشگاه', 'درس خوند', 'من', 'استخر', 'شنا کرد', 'گربه', 'حیاط', 'موش گرفت'].map((text) => say('put', { text }));
const at = (s, ...x) => [go(1), ...write, go(s), ...x];
const voice = (i) => say('voice', { i, id: 'aaaaaa', a: 0, b: 0.8 });
const trap = [say('trap', { v: false }), 6, say('vote', { v: true })];
const moments = {
  tale: [[], 3], fridge: [times(2, say('open')), 3], ends: [times(3, say('open')), 3],
  book: [[go(1)], 3], where: [[go(1), ...write.slice(0, 4)], 3], map: [[go(1), ...write], 3],
  voice: [at(2), 3], rec: [at(2, voice(0), voice(12), say('rec', { i: 1 })), 3], voiced: [at(2, ...write.map((_, i) => voice(i)), voice(12)), 3],
  talk: [at(3), 3], one: [at(3, say('next')), 3], busy: [at(3, 1, say('run')), 1.6], fresh: [at(3, say('run')), 7], like: [at(3, say('run'), 7, say('sure', { v: false }), say('like')), 2],
  clash: [at(3, ...[0, 4, 2].map((i) => say('pick', { i })), 7), 2], caught: [at(3, ...[0, 4, 2].map((i) => say('pick', { i })), 7, say('sure', { v: false })), 2], which: [[...at(3, ...[0, 4, 2].map((i) => say('pick', { i })), say('sure', { v: false })), go(4)], 3], smart: [[...at(3, ...[0, 4, 2].map((i) => say('pick', { i })), say('sure', { v: false })), go(4), say('tap', { i: 1 })], 3], cat: [[...at(3, ...[9, 1, 5].map((i) => say('pick', { i })), say('sure', { v: false })), go(4), say('tap', { i: 0 })], 3], ask: [at(5), 3], asked: [at(5, say('ask')), 6], trap: [at(5, say('ask'), 6, say('trap', { v: false })), 6], fooled: [at(5, say('ask'), 6, ...trap), 2], end: [at(5, say('ask'), 6, ...trap, say('end')), 2], safe: [at(5, say('ask'), 6, ...trap, say('end'), say('safe')), 2],
  gift: [at(6), 3], air: [at(6, 1, say('film')), 4.6], credits: [at(6, 1, say('film')), 15.5],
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
