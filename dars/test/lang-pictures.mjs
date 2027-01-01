// Pictures of the six short lessons: node test/lang-pictures.mjs <folder> <width> <height> [lesson or lesson/moment …]
// Says TOO MUCH where the words do not fit. One sheet per lesson.
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { MOMENTS } from './lang-moments.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
let bad = 0;
page.on('pageerror', (e) => (bad++, console.log('ERR', e.message)));
for (const [lesson, moments] of Object.entries(MOMENTS)) {
  const names = Object.keys(moments).filter((x) => !only.length || only.includes(lesson) || only.includes(`${lesson}/${x}`));
  if (!names.length) continue;
  await page.goto('about:blank');
  await page.goto(new URL(`../index.html#solo&lesson=${lesson}`, import.meta.url).href);
  await page.waitForFunction(() => window.dars?.show.stage);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const shots = [];
  for (const name of names) {
    const verdict = await page.evaluate((actions) => {
      const { hub, show } = window.dars;
      show.loop = () => {};
      hub.dispatch({ type: 'reset' });
      for (const a of actions) hub.dispatch(a);
      const { stage, panel } = show;
      const { render } = stage.renderer;
      stage.renderer.render = () => {};
      for (let t = 0; t < 2.5; t += 0.05) stage.frame(0.05);
      stage.renderer.render = render;
      stage.frame(0.001);
      panel.getAnimations({ subtree: true }).forEach((x) => x.finish()); // measure where the words come to rest
      const out = [...panel.querySelectorAll('*')].some((x) => x.getBoundingClientRect().bottom > innerHeight - 50 * (innerWidth < 500));
      return panel.scrollHeight > panel.clientHeight + 2 || panel.scrollWidth > panel.clientWidth + 2 ? `TOO MUCH TEXT ${panel.scrollHeight} > ${panel.clientHeight}` : out ? 'TOO LOW' : 'ok';
    }, moments[name]);
    await page.waitForTimeout(500);
    shots.push((await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64'));
    if (verdict !== 'ok') bad++;
    if (verdict !== 'ok') console.log(lesson, name, verdict);
  }
  const sheet = await browser.newPage({ viewport: { width: +w < 500 ? 1560 : 1640, height: 400 } });
  await sheet.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${+w < 500 ? 6 : 3},1fr);gap:6px;background:#333">${shots.map((x) => `<img style="width:100%" src="data:image/jpeg;base64,${x}">`).join('')}`);
  await sheet.screenshot({ path: `${out}/${lesson}-${w}.png`, fullPage: true });
  await sheet.close();
  console.log(lesson, names.length);
}
await browser.close();
console.log(bad ? `RESULT=BAD ${bad}` : 'RESULT=OK');
