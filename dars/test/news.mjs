// The strange newspaper with three windows, a real finger and a made-up painter.
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/news.mjs [folder for pictures] [picture files for the painter…]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { write } from './write.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const [out, ...files] = process.argv.slice(2);
if (out) await mkdir(out, { recursive: true });
const html = await readFile(new URL('../index.html', import.meta.url));
const pictures = await Promise.all(files.map((f) => readFile(f)));
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
if (!pictures.length) { // two coloured pictures do
  const p = await browser.newPage({ viewport: { width: 1024, height: 576 } });
  for (const c of ['#a33', '#36a']) {
    await p.setContent(`<body style="margin:0;background:radial-gradient(#fff,${c})">`);
    pictures.push(await p.screenshot({ type: 'jpeg' }));
  }
  await p.close();
}
const calls = [];
let broken = '';
const server = createServer(async (q, res) => {
  const url = new URL(q.url, 'http://x');
  if (!url.pathname.startsWith('/ai/')) return res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html);
  const json = (x) => res.setHeader('Content-Type', 'application/json').end(JSON.stringify(x));
  const body = Buffer.concat(await Array.fromAsync(q));
  const id = url.searchParams.get('id');
  if (url.pathname === '/ai/media' && q.method === 'GET') return id === 'none' ? json({ error: 'gone' }) : res.setHeader('Content-Type', 'image/jpeg').end(pictures[+id.slice(3) % pictures.length]);
  if (url.pathname === '/ai/media') return calls.push(['media', body.length]), out && writeFile(`${out}/ref-${calls.length}.jpg`, body), json({ id: 'ref0' });
  const a = JSON.parse(body);
  calls.push([url.pathname.slice(4), a]);
  await new Promise((r) => setTimeout(r, 700));
  if (broken) return json({ error: broken });
  if (url.pathname === '/ai/talk') return json({ text: true ? 'Cinematic night courtyard in Shiraz, a round copper pomegranate time machine with gears glows warmly, a ten-year-old Iranian boy with a pilot hat and a red scarf reaches for the door, his father watches from a lit window, low camera, soft volumetric light.' : 'بیب بیب! داریوش دستورش رو داد، کاپیتان. پسرش خشایارشا هم ادامه داد.' });
  json({ id: `img${calls.filter((c) => c[0] === 'paint').length - 1}` });
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const relay = process.env.RELAY ?? 'http://127.0.0.1:8787';
const errors = [];
const watch = (page, name) => {
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
  page.setDefaultTimeout(60000);
};
const laptop = await browser.newContext({ viewport: { width: 1366, height: 700 }, permissions: ['microphone', 'clipboard-read', 'clipboard-write'], acceptDownloads: true });
const mobile = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, permissions: ['microphone'], deviceScaleFactor: 1 });
for (const c of [laptop, mobile]) await c.addInitScript((x) => (window.DARS_AI = x), `${base}ai`);
const teacher = await laptop.newPage();
watch(teacher, 'teacher');
await teacher.goto(`${base}#teacher&relay=${relay}`);
const [show] = await Promise.all([teacher.waitForEvent('popup'), teacher.click('[data-open]')]);
watch(show, 'show');
await show.setViewportSize({ width: 1280, height: 720 });
await teacher.selectOption('.which', 'time'); // the call starts on the map; the painter says hello in the film
await teacher.waitForFunction(() => window.dars.hub.link && window.dars.hub.line?.ws.readyState === 1 && window.dars.hub.state.t.ai);
const phone = await mobile.newPage();
watch(phone, 'phone');
await phone.goto(base + '#' + (await teacher.evaluate(() => window.dars.hub.link)).split('#')[1]);
await phone.click('.door button');
await phone.waitForFunction(() => window.dars?.show.state);

const until = (fn, arg, page = teacher) => page.waitForFunction(fn, arg);
const press = (page, action) => page.locator(`.panel [data-act='${JSON.stringify(action)}'], .do [data-act='${JSON.stringify(action)}']`).first().dispatchEvent('click');
let n = 0;
async function shot(name) {
  n += 1;
  if (!out) return console.log('ok', name);
  await new Promise((r) => setTimeout(r, 2500));
  await Promise.all([teacher, show, phone].map((p, i) => p.screenshot({ path: `${out}/${n}-${name}-${['teacher', 'show', 'phone'][i]}.png` })));
  console.log('ok', name);
}
/** A real finger on the glass of the phone; points from 0 to 1 on the sheet. */
const glass = await mobile.newCDPSession(phone);
async function finger(points) {
  const at = await phone.evaluate((list) => list.map(([x, y]) => window.dars.show.stage.toScreen([0.95 + (x - 0.5) * 6.5, 1.15 + (0.5 - y) * 6.5, 0.35])), points);
  const touch = (type, touchPoints) => glass.send('Input.dispatchTouchEvent', { type, touchPoints });
  await touch('touchStart', [at[0]]);
  for (const p of at.slice(1)) await touch('touchMove', [p]), await new Promise((r) => setTimeout(r, 25));
  await touch('touchEnd', []);
}
const circle = (x, y, r) => Array.from({ length: 17 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 8), y + r * Math.sin((i * Math.PI) / 8)]);

await teacher.selectOption('.which', 'paint');
await until(() => window.dars.hub.state.lesson === 'paint' && window.dars.hub.state.turn && window.dars.hub.state.p.ai);
await until(() => window.dars.show.state.lesson === 'paint' && window.dars.show.stage?.pointUnder, null, phone);

// the secret: only his phone sees it
await finger(circle(0.5, 0.5, 0.3));
await finger([[0.5, 0.05], [0.5, 0.15]]);
await until(() => window.dars.hub.state.p.sk.length === 2);
const sk = await teacher.evaluate(() => window.dars.hub.state.p.sk);
assert.ok(sk[0].length > 20 && sk[0].length < 60, sk[0]);
await until(() => /راز/.test(document.querySelector('.panel').textContent), null, show);
assert.ok(!/راز/.test(await phone.locator('.panel').textContent()));
await shot('secret');
await teacher.keyboard.press('Enter'); // does nothing: only he decides
assert.equal(await teacher.evaluate(() => window.dars.hub.state.p.hid), false);
await press(phone, { type: 'p.hide' });
await until(() => window.dars.hub.state.p.hid);
for (let i = 1; i <= 3; i++) await teacher.keyboard.press('Enter'), await until((k) => window.dars.hub.state.p.lv === k, i);

// the small painter
await teacher.keyboard.press('Enter');
await teacher.keyboard.press('Enter');
for (const page of [show, phone]) await page.waitForFunction(() => window.dars.show.state.p.w === 0 && window.dars.show.stage.step === 16);
await shot('cat');

// his creature, written and drawn on the phone
await teacher.selectOption('.where', '2');
for (const [key, text] of [['bd', 'لاک‌پشت'], ['ad', 'چرخِ مسابقه']]) {
  await phone.waitForSelector(`[data-send="p.${key}"]`);
  await phone.fill('.ask input', text);
  await phone.click('.ask button');
  await until((k) => window.dars.hub.state.p[k], key);
}
await write(teacher, 'p.nm', 'لاکی‌توربو');
await until(() => window.dars.hub.state.p.nm === 'لاکی‌توربو');
await until(() => window.dars.show.state.p.nm, null, phone);
await phone.click('[data-p="p.pen-3"]');
await until(() => window.dars.hub.state.p.pen === 3);
await until(() => window.dars.show.state.p.pen === 3, null, phone);
await finger(circle(0.5, 0.45, 0.28));
await phone.click('[data-p="p.pen-0"]');
await until(() => window.dars.show.state.p.pen === 0, null, phone);
for (const x of [0.33, 0.67]) await finger(circle(x, 0.75, 0.1));
await finger([[0.1, 0.1], [0.2, 0.2]]);
await until(() => window.dars.hub.state.p.ink.length === 4);
await press(phone, { type: 'p.undo' });
await until(() => window.dars.hub.state.p.ink.length === 3 && window.dars.hub.state.p.ink[0][0] === '3');
await shot('drawing');
await press(phone, { type: 'p.ok' });
await until(() => window.dars.hub.state.p.ok);
await teacher.keyboard.press('Enter');
await until(() => window.dars.hub.state.p.busy === 0);
await until(() => window.dars.hub.state.p.pic);
const first = calls.find((c) => c[0] === 'paint')[1];
assert.match(first.prompt, /child's drawing/);
assert.equal(first.ref, 'ref0');
assert.match(calls.find((c) => c[0] === 'talk')[1].messages[0].content, /لاک‌پشت.*چرخِ مسابقه/);
const arrived = (key) => Promise.all([show, phone].map((page) => page.waitForFunction((k) => window.dars.show.pictures.image(window.dars.show.state.p[k]) && !window.dars.show.stage.reveal, key)));
await arrived('pic');
await shot('alive');
await phone.fill('.ask input', 'کلاهِ قرمز');
await phone.click('.ask button');
await until(() => window.dars.hub.state.p.made === 2 && window.dars.hub.state.p.busy === null);
assert.match(calls.filter((c) => c[0] === 'talk').at(-1)[1].messages[0].content, /کلاهِ قرمز/);

// the news, with the same creature as a model
await teacher.keyboard.press('Enter');
await write(teacher, 'p.pl', 'توی کوچه‌ی ما');
await until(() => window.dars.hub.state.p.pl === 'کوچه‌ی ما');
await until(() => window.dars.show.state.p.pl, null, phone);
await phone.fill('.ask input', 'گل می‌زد');
await phone.click('.ask button');
await until(() => window.dars.hub.state.p.dd);
await press(teacher, { type: 'p.paint' });
await until(() => window.dars.hub.state.p.np);
assert.match(calls.findLast((c) => c[0] === 'paint')[1].prompt, /exactly the same/);
await arrived('np');
await shot('newspaper');

// the painter falls asleep: nobody waits for ever
broken = 'budget';
await press(teacher, { type: 'p.paint' });
await until(() => window.dars.hub.state.p.fail === 'budget');
await teacher.keyboard.press('Enter');
await until(() => window.dars.hub.state.p.np === 'own' && !window.dars.hub.state.p.fail);
broken = '';
// a picture from the laptop, for example from Gemini
await teacher.setInputFiles('.do [data-pick]', { name: 'x.jpg', mimeType: 'image/jpeg', buffer: pictures[0] });
await until(() => /^[0-9a-z]{6,}$/.test(window.dars.hub.state.p.np));

// detective, stamp, and the page in Downloads
await teacher.selectOption('.where', '4');
await press(phone, { type: 'p.vote', v: false });
await until(() => window.dars.hub.state.p.v === false);
for (let i = 0; i < 7; i++) await teacher.keyboard.press('Enter');
await until(() => window.dars.hub.state.p.end);
await shot('detective');
await teacher.keyboard.press('Enter');
await press(phone, { type: 'p.stamp' });
await until(() => window.dars.hub.state.p.st);
await arrived('np');
await shot('stamp');
for (const [page, button] of [[show, '[data-news]'], [teacher, '.do [data-news]']]) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.click(button)]);
  assert.equal(file.suggestedFilename(), 'rooznameh-yasin.jpg');
  const bytes = await readFile(await file.path());
  assert.ok(bytes.length > 90000, `${bytes.length}`);
  if (out) await writeFile(`${out}/rooznameh.jpg`, bytes);
}
// another lesson and back: nothing is lost
await teacher.selectOption('.which', 'duel');
await teacher.selectOption('.which', 'paint');
await until(() => window.dars.hub.state.lesson === 'paint' && window.dars.hub.state.p.nm === 'لاکی‌توربو' && window.dars.hub.state.p.st);

assert.ok(calls.filter((c) => c[0] === 'paint').length <= 4);
assert.deepEqual(errors, []);
await browser.close();
server.close();
console.log('RESULT=OK');
