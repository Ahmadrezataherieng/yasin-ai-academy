// Every page of every lesson in three windows: teacher, small copy and his phone show the same, and nothing is cut off.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/together.mjs [lesson ...]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html)).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--disable-3d-apis'] });
const laptop = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const mobile = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
await laptop.addInitScript(() => (window.DARS_AI = '/no-ai')); // the real painter stays out of it
const errors = [];
const open = async (context, address) => {
  const p = await context.newPage();
  p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(address);
  return p;
};
const teacher = await open(laptop, `${base}#teacher&relay=${process.env.RELAY ?? 'http://127.0.0.1:8787'}`);
await teacher.waitForFunction(() => window.dars?.hub.line?.ws.readyState === 1 && window.dars.hub.link);
const phone = await open(mobile, `${base}#${(await teacher.evaluate(() => window.dars.hub.link)).split('#')[1]}`);
await phone.click('.door button');
await phone.waitForFunction(() => window.dars?.show?.state);
const state = () => teacher.evaluate(() => window.dars.hub.state);

const copy = () => teacher.frames()[1];
const look = (p) => p.evaluate(() => {
  const { show } = window.dars;
  const panel = document.querySelector('.panel');
  const box = panel.getBoundingClientRect();
  const cut = [...panel.querySelectorAll('button, h1, input')].filter((b) => b.offsetWidth).filter((b) => {
    const r = b.getBoundingClientRect();
    return r.left < -2 || r.right > innerWidth + 2 || r.top < -2 || (r.bottom > innerHeight + 2 && panel.scrollHeight <= panel.clientHeight + 2);
  }).map((b) => b.textContent.trim().slice(0, 30));
  return { lesson: show.state.lesson, s: show.state.s, head: panel.querySelector('h1, h2, p')?.textContent ?? '', text: document.body.innerText, cut, wide: document.documentElement.scrollWidth - innerWidth, high: Math.round(box.bottom - innerHeight) };
});
const bad = [];
const only = process.argv.slice(2);
const names = (await teacher.$$eval('.which option', (all) => all.map((o) => o.value))).filter((x) => !only.length || only.includes(x));
let pages = 0;
for (const lesson of names) {
  if ((await state()).lesson !== lesson) await teacher.selectOption('.which', lesson);
  for (let s = 0; ; s++) {
    await Promise.all([phone, copy()].map((p) => p.waitForFunction(([l, n]) => window.dars.show.state.lesson === l && window.dars.show.state.s === n, [lesson, s])));
    await teacher.waitForTimeout(250);
    pages += 1;
    const [far, small] = [await look(phone), await look(copy())];
    const own = await teacher.evaluate(() => document.body.innerText);
    const say = (what) => bad.push(`${lesson} ${s + 1}: ${what}`);
    const secret = ['paint 0', 'duel 3'].includes(`${lesson} ${s}`); // he draws or picks it, his brother must not see it
    if (far.head !== small.head && !secret) say(`phone «${far.head}», small copy «${small.head}»`);
    if (!far.head) say('no heading');
    for (const [name, text] of [['phone', far.text], ['small', small.text], ['teacher', own]]) for (const x of text.match(/undefined|NaN|\[object|null/g) ?? []) say(`${name} says ${x}`);
    for (const [name, v] of [['phone', far], ['small', small]]) {
      if (v.cut.length) say(`${name} cuts ${v.cut.join(' | ')}`);
      if (v.wide > 0) say(`${name} too wide by ${v.wide}`);
    }
    if (!/وصله/.test(await teacher.textContent('[data-copy] span'))) say('the teacher does not see him');
    if (await teacher.isDisabled('[data-step="1"]')) break;
    await teacher.click('[data-step="1"]');
  }
}
console.log(bad.join('\n'));
assert.deepEqual(errors, []);
assert.equal(bad.length, 0);
console.log(`RESULT=OK ${pages} pages`);
await browser.close();
server.close();
