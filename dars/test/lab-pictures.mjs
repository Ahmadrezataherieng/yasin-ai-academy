// Pictures of the studios: node test/lab-pictures.mjs <folder> <width> <height> <studio> [task numbers from 0]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, w, h, id, ...only] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto(new URL(`../index.html#lab${id === 'shelf' ? '' : `=${id}`}`, import.meta.url).href);
await page.waitForSelector('.lab');
const n = id === 'shelf' ? [0] : only.length ? only : await page.evaluate(() => window.dars.lab.studio.tasks.map((_, i) => i));
for (const i of n) {
  if (id !== 'shelf') await page.evaluate((i) => window.dars.lab.go(i), +i);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/${id}-${w}-${i}.png` });
  const bad = await page.evaluate(() => [...document.querySelectorAll('.lab section, .lab')].filter((x) => !x.matches('.shelf') && (x.scrollHeight > x.clientHeight + 2 || x.scrollWidth > x.clientWidth + 2)).map((x) => `${x.className || 'section'} ${x.scrollHeight}>${x.clientHeight}`).concat(document.querySelector('.view')?.clientHeight < 240 ? [`view only ${document.querySelector('.view').clientHeight}`] : []).join());
  console.log(id, i, bad || 'ok');
}
await browser.close();
