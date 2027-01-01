// The duel with three windows and a real finger, then the link of his quiz.
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/duel.mjs [folder for pictures]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');

const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });
const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((q, res) => (q.url.startsWith('/ai/') ? res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"error":"off"}') : res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html))).listen(0);
const base = process.env.LIVE ?? `http://127.0.0.1:${server.address().port}/`;
const relay = process.env.RELAY ?? 'http://127.0.0.1:8787';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const errors = [];
const watch = (page, name) => {
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && !/Failed to load resource|ERR_|cloudflareinsights/.test(m.text()) && errors.push(`${name}: ${m.text()}`));
  page.setDefaultTimeout(30000);
};
const laptop = await browser.newContext({ viewport: { width: 1366, height: 700 }, permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
const mobile = await browser.newContext({ viewport: { width: 390, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
await mobile.addInitScript(() => (navigator.share = async (x) => void (window.shared = x)));
const teacher = await laptop.newPage();
watch(teacher, 'teacher');
await teacher.goto(`${base}#teacher${process.env.LIVE ? '' : `&relay=${relay}`}`);
const [show] = await Promise.all([teacher.waitForEvent('popup'), teacher.click('[data-open]')]);
watch(show, 'show');
await show.setViewportSize({ width: 1280, height: 720 });
await teacher.waitForFunction(() => window.dars.hub.link && window.dars.hub.line?.ws.readyState === 1);
const phone = await mobile.newPage();
watch(phone, 'phone');
await phone.goto(base + '#' + (await teacher.evaluate(() => window.dars.hub.link)).split('#')[1]);
await phone.tap('button');
await teacher.selectOption('.which', 'duel');
await phone.waitForFunction(() => window.dars?.show.state?.lesson === 'duel');
for (const page of [teacher, show, phone]) await page.evaluate(() => { const s = window.dars.show?.stage; if (s) { const f = s.renderer.render.bind(s.renderer); let t = 0; s.renderer.render = (...x) => performance.now() - t > 400 && ((t = performance.now()), f(...x)); } });
const until = (fn, x) => teacher.waitForFunction(fn, x, { polling: 50 });
const d = () => teacher.evaluate(() => window.dars.hub.state.d);
const same = (page, fn, x) => page.waitForFunction(fn, x, { polling: 50 });
const shot = async (name) => {
  if (!out) return;
  await teacher.waitForTimeout(900);
  for (const [who, page] of Object.entries({ teacher, show, phone })) await page.screenshot({ path: `${out}/${name}-${who}.png` });
};
const green = () => teacher.click('[data-next]');

await phone.tap('[data-p="d.pool-1"]');
await until(() => window.dars.hub.state.d.pool === 1);
await shot('1-pool');
await green(); // round one
await green(); // now!
await same(phone, () => document.querySelector('.bulbs'));
const began = Date.now();
assert.ok(await show.locator('[data-p="d.tap-1"]').isDisabled(), 'his brother waits');
await phone.tap('[data-p="d.tap-1"]');
await until(() => window.dars.hub.state.d.r[1].h[0] === 8);
await until(() => !window.dars.hub.state.d.cold[1]);
assert.ok(Date.now() - began > 3500, 'about five seconds');
for (const i of [1, 2, 4]) await show.click(`[data-p="d.tap-${i}"]`);
await until(() => window.dars.hub.state.d.r[1].got[1] === 1);
await shot('2-brother-first');
for (const i of [2, 4]) await phone.tap(`[data-p="d.tap-${i}"]`);
await until(() => window.dars.hub.state.d.r[1].open);
assert.deepEqual((await d()).pts, [1, 2]);
await green(), await green();
await same(phone, () => document.querySelector('.tiles'));
await phone.tap('[data-p="d.tap-0"]');
await until(() => window.dars.hub.state.d.cold[0] === 2);
await same(phone, () => document.querySelector('.miss') && document.querySelector('[data-p="d.tap-1"]').disabled);
await shot('3-miss');
await same(phone, () => !document.querySelector('.miss'));
for (const i of [1, 3, 5]) await phone.tap(`[data-p="d.tap-${i}"]`);
await until(() => window.dars.hub.state.d.r[1].open);
assert.deepEqual((await d()).pts, [3, 2]);
await shot('4-open');

// he picks a question, his brother answers, the app counts
await teacher.selectOption('.where', '3');
const ask = async (i, g) => {
  await phone.tap(`[data-p="d.ask-${i}"]`);
  await same(show, () => document.querySelector('[data-p="d.guess-0"]'));
  await shot(`5-asked-${i}`);
  await show.click(`[data-p="d.guess-${g}"]`);
  await same(phone, () => document.querySelector('[data-p="d.on-"]'));
  await shot(`5-answer-${i}`);
};
const on = async () => (await phone.tap('[data-p="d.on-"]'), await same(phone, () => document.querySelector('[data-p="d.more-"]')));
await ask(0, 0); // wrong
await until(() => window.dars.hub.state.d.pts[0] === 5);
await on();
await ask(3, 1); // right
await until(() => window.dars.hub.state.d.pts[1] === 3);
await on();
await phone.tap('[data-p="d.more-"]');
await until(() => window.dars.hub.state.d.id === 9);
await ask(9, 0);
await until(() => window.dars.hub.state.d.pts[0] === 7);
await same(phone, () => document.querySelector('[data-quiz]'));
await shot('6-link');
await phone.tap('[data-quiz]');
const shared = await same(phone, () => window.shared?.url).then((x) => x.jsonValue());
await teacher.click('.do [data-quiz]');
await same(teacher, () => /کپی شد/.test(document.querySelector('.do [data-quiz]')?.textContent));
assert.equal(await teacher.evaluate(() => navigator.clipboard.readText()), shared);

// the creativity round: nobody sees an answer before both are there
await teacher.selectOption('.where', '4');
await phone.fill('[name=q]', 'تخم‌مرغ‌ها خوابن، یواش!');
await phone.tap('.ask button');
await until(() => window.dars.hub.state.d.m.x[0]);
await same(show, () => /نوبتِ توئه/.test(document.querySelector('.panel').textContent));
for (const page of [show, teacher]) assert.ok(!/تخم/.test(await page.locator('body').innerText()));
await show.fill('[name=q]', 'باز هم تو؟');
await show.press('[name=q]', 'Enter');
await same(phone, () => /باز هم تو/.test(document.querySelector('.panel').textContent));
await shot('6b-wild');
await show.click('[data-p="d.judge-03"]');
await show.click('[data-p="d.judge-11"]');
await until(() => window.dars.hub.state.d.m.st.join() === '3,1');
await shot('6c-wild');

await teacher.selectOption('.where', '5');
await phone.tap('[data-p="d.card-3"]');
await until(() => window.dars.hub.state.d.c === 3);
await green(); // he has explained it
await same(phone, () => document.querySelector('[data-p="d.reply-1"]'));
await shot('7-question');
await phone.tap('[data-p="d.reply-1"]');
await until(() => window.dars.hub.state.d.st === 3);
await shot('7-card');
await teacher.selectOption('.where', '6');
await green();
await until(() => window.dars.hub.state.d.won);
await shot('8-end');

// a friend opens it
const friend = await mobile.newPage();
watch(friend, 'friend');
await friend.goto(`${base}?f#${shared.split('#')[1]}`);
assert.match(await friend.locator('h1').textContent(), /یاسین/);
const pic = async (name) => out && friend.screenshot({ path: `${out}/${name}.png` });
await pic('q0');
await friend.tap('[data-next]');
for (const i of [1, 2]) await friend.tap(`[data-tap="${i}"]`);
await pic('q1');
await friend.tap('[data-tap="4"]');
await friend.tap('[data-next]');
await friend.tap('[data-tap="0"]');
await pic('q2');
await friend.waitForTimeout(1000);
for (const i of [1, 3, 5]) await friend.tap(`[data-tap="${i}"]`);
await friend.tap('[data-next]');
for (const i of [1, 4]) await friend.tap(`[data-tap="${i}"]`);
await pic('q3');
await friend.tap('[data-next]');
await friend.tap('[data-say="0"]'); // wrong
await pic('q4');
await friend.tap('[data-next]');
await friend.tap('[data-say="1"]');
await friend.tap('[data-next]');
await friend.tap('[data-say="2"]');
await friend.tap('[data-next]');
assert.match(await friend.locator('h1').textContent(), /۴ از ۶/);
await pic('q5');
await friend.tap('[data-write]');
await friend.fill('[name=from]', 'سارا');
for (const i of [1, 4, 7]) await friend.tap(`[data-pick="${i}"]`);
await pic('q6');
await friend.tap('[data-send]');
const again = await same(friend, () => window.shared?.url).then((x) => x.jsonValue());
assert.ok(again !== shared);
const second = await mobile.newPage();
await second.goto(`${base}?g#${again.split('#')[1]}`);
assert.match(await second.locator('h1').textContent(), /سارا/);

assert.deepEqual(errors, []);
console.log('RESULT=OK duel');
await browser.close();
server.close();
