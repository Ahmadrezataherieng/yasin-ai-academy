// Pictures of the short lessons: node test/learn-pictures.mjs <folder> <width> <height> [lesson…]
// Every screen at its start and after the green button was followed to its end; also says where text does not fit.
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { LEARN_LESSONS, LEARN_SCREENS } from '../src/learn/index.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', (e) => console.log('ERR', e.message));
page.on('console', (m) => m.type() === 'error' && console.log('ERR', m.text()));
const extra = { see: { near: [{ type: 'learn.put', x: 80, y: 70 }] }, ways: { trick: [{ type: 'learn.do' }] } };
for (const lesson of only.length ? only : LEARN_LESSONS) {
  await page.goto('about:blank');
  await page.goto(new URL(`../index.html#solo&lesson=${lesson}`, import.meta.url).href);
  await page.waitForFunction(() => window.dars?.show.stage);
  for (const [s, name] of LEARN_SCREENS[lesson].entries()) {
    for (const end of [false, true]) {
      const acts = end ? extra[lesson]?.[name] ?? null : [];
      const text = await page.evaluate(({ s, acts, end }) => {
        const { hub, show } = window.dars;
        const all = [];
        const fits = () => { const { panel } = show; if (panel.scrollHeight > panel.clientHeight + 2 || panel.scrollWidth > panel.clientWidth + 2) all.push(`TOO MUCH TEXT ${panel.scrollHeight} > ${panel.clientHeight}: ${panel.textContent.slice(0, 60)}`); };
        if (!end) hub.dispatch({ type: 'go', s: s ? s - 1 : 1 }), hub.dispatch({ type: 'go', s });
        fits();
        if (acts) acts.forEach((a) => hub.dispatch(a));
        else for (let i = 0; i < 40; i++) { // the green buttons and right answers, until nothing moves
          const main = show.panel.querySelector('.btn.main') ?? show.panel.querySelectorAll('.btn')[i % 3];
          if (!main) break;
          const before = JSON.stringify(hub.state.learn);
          main.click();
          fits();
          if (i > 12 && JSON.stringify(hub.state.learn) === before) break;
        }
        for (let t = 0; t < 4; t += 0.05) show.stage.frame(0.05);
        fits();
        return [...new Set(all)];
      }, { s, acts, end });
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${out}/${lesson}-${s}-${name}-${end ? 'b' : 'a'}.png` });
      for (const t of text) console.log(lesson, name, t);
    }
  }
}
await browser.close();
