// The film lesson with three windows, a made-up painter and a made-up microphone.
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/film.mjs [folder for pictures] [picture files for the painter…]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { write } from './write.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const [out, ...files] = process.argv.slice(2);
if (out) await mkdir(out, { recursive: true });
const html = await readFile(new URL('../index.html', import.meta.url));
const pictures = await Promise.all(files.map((f) => readFile(f)));
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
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
  if (url.pathname === '/ai/media') return calls.push(['media', body.length]), json({ id: 'ref0' });
  const a = JSON.parse(body);
  calls.push([url.pathname.slice(4), a]);
  await new Promise((r) => setTimeout(r, 700));
  if (broken) return json({ error: broken });
  if (url.pathname === '/ai/talk') return json({ text: /order/.test(a.system) ? 'Cinematic night courtyard in Shiraz, a round copper pomegranate time machine with gears glows warmly, a ten-year-old Iranian boy with a pilot hat and a red scarf reaches for the door, his father watches from a lit window, low camera, soft volumetric light.' : 'بیب بیب! داریوش دستورش رو داد، کاپیتان. پسرش خشایارشا هم ادامه داد.' });
  json({ id: `img${calls.filter((c) => c[0] === 'paint').length - 1}` });
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const relay = process.env.RELAY ?? 'http://127.0.0.1:8787';
const errors = [];
const watch = (page, name) => {
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
  page.setDefaultTimeout(20000);
};
const laptop = await browser.newContext({ viewport: { width: 1366, height: 700 }, permissions: ['microphone', 'clipboard-read', 'clipboard-write'], acceptDownloads: true });
const mobile = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, permissions: ['microphone'], deviceScaleFactor: 2 });
for (const c of [laptop, mobile]) await c.addInitScript((x) => (window.DARS_AI = x), `${base}ai`);
const teacher = await laptop.newPage();
watch(teacher, 'teacher');
await teacher.goto(`${base}#teacher&relay=${relay}`);
await teacher.selectOption('.which', 'time');
const [show] = await Promise.all([teacher.waitForEvent('popup'), teacher.click('[data-open]')]);
watch(show, 'show');
await show.setViewportSize({ width: 1280, height: 720 });
await teacher.waitForFunction(() => window.dars.hub.link && window.dars.hub.line?.ws.readyState === 1 && window.dars.hub.state.t.ai);
const phone = await mobile.newPage();
watch(phone, 'phone');
await phone.goto(base + '#' + (await teacher.evaluate(() => window.dars.hub.link)).split('#')[1]);
await phone.click('.door button');
await phone.waitForFunction(() => window.dars?.show.state);

const t = (page = teacher) => page.evaluate(() => (window.dars.hub ?? window.dars.show).state.t);
const until = (fn, arg, page = teacher) => page.waitForFunction(fn, arg);
let n = 0;
async function shot(name) {
  await new Promise((r) => setTimeout(r, out ? 1700 : 150));
  for (const [page, who] of [[show, 'show'], [phone, 'phone'], [teacher.frames()[1], 'preview']]) {
    const much = await page.evaluate(() => {
      const p = document.querySelector('.panel');
      const last = [...p.children].at(-1)?.getBoundingClientRect();
      const nav = document.querySelector('.page').getBoundingClientRect();
      return p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2 ? `TOO MUCH TEXT ${p.scrollHeight} > ${p.clientHeight}` : last && nav.width && last.bottom > nav.top + 2 ? 'TOUCHES THE PAGE NUMBER' : '';
    });
    if (much) console.log(`!! ${name} ${who}: ${much}`);
  }
  if (out) await Promise.all([teacher, show, phone].map((p, i) => p.screenshot({ path: `${out}/${String(n).padStart(2, '0')}-${name}-${['teacher', 'show', 'phone'][i]}.png` })));
  n += 1;
  console.log('ok', name);
}
const enter = () => teacher.keyboard.press('Enter');
const say = async (page, text) => {
  await page.fill('.panel .ask input', text);
  await page.click('.panel .ask button');
};
const seen = (id) => Promise.all([show, phone].map((p) => p.waitForFunction((x) => window.dars.show.pictures.all.get(x)?.image || window.dars.show.pictures.all.get(x)?.voice, id)));

await shot('hello');
await enter();
await say(phone, 'یه انارِ گنده‌ی مسی با چرخ‌دنده'); // Yasin writes on his phone
await until(() => window.dars.hub.state.t.mach);
await shot('hero');
await write(teacher, 't.hero', 'یاسین، موی مشکی، کلاهِ خلبانی و شالِ قرمز');
await until(() => window.dars.hub.state.t.hero);
await shot('look');
await phone.click('[data-p="t-t.look-1"]');
await until(() => window.dars.hub.state.t.look === 1);
await shot('ready');
await enter();
await until(() => window.dars.hub.state.t.en);
await shot('painting');
await until(() => window.dars.hub.state.t.cast);
await seen((await t()).cast);
await shot('machine');
assert.equal(calls.filter((c) => c[0] === 'media').length, 0);
await enter();
await shot('scene1');
await say(phone, 'توی حیاط روشنش کردم، بابا از پنجره نگاه می‌کرد');
await until(() => window.dars.hub.state.t.shots[0].w);
await shot('scene1-words');
await phone.click('[data-p="t-t.paint-go"]');
await until(() => window.dars.hub.state.t.shots[0].pic);
assert.equal(calls.filter((c) => c[0] === 'media').length, 1, 'the machine goes along');
assert.match(calls.findLast((c) => c[0] === 'paint')[1].prompt, /reference image/);
await shot('scene1-done');
await enter();
await shot('scene2');
// a drawing on paper, taken with the phone
await write(teacher, 't.say', 'سال‌ها مثل برف می‌ریختن و من جیغ می‌زدم');
await phone.waitForSelector('.panel [data-pick]', { state: 'attached' });
await phone.setInputFiles('.panel [data-pick]', { name: 'paper.jpg', mimeType: 'image/jpeg', buffer: pictures[0] });
await until(() => window.dars.hub.state.t.shots[1].pic);
await seen((await t()).shots[1].pic);
await enter();
await until(() => window.dars.hub.state.t.i === 2); // the key may come through the small copy
// the painter fails, then the ready picture
broken = 'budget';
await teacher.evaluate(() => window.dars.hub.dispatch({ type: 't.say', text: 'کارگرها داشتن یه ستونِ گنده می‌بردن بالا' }));
await enter();
await until(() => window.dars.hub.state.t.fail === 'budget');
await shot('budget');
await enter();
await until(() => window.dars.hub.state.t.shots[2].pic === 'ready');
await shot('scene3-ready');
broken = '';
await enter();
await shot('scene4');
await teacher.evaluate(() => window.dars.hub.dispatch({ type: 't.say', text: 'یه نگهبان اومد، گوشیم رو نشونش دادم، ترسید' }));
await enter();
await until(() => window.dars.hub.state.t.shots[3].pic);
await enter();
await teacher.evaluate(() => window.dars.hub.dispatch({ type: 't.say', text: 'یه بزِ کوچولو هم باهام اومده بود!' }));
// a picture from somewhere else is pasted
await teacher.evaluate(async () => {
  const c = Object.assign(document.createElement('canvas'), { width: 800, height: 450 });
  const g = c.getContext('2d');
  g.fillStyle = '#284';
  g.fillRect(0, 0, 800, 450);
  const blob = await new Promise((r) => c.toBlob(r));
  const data = new DataTransfer();
  data.items.add(new File([blob], 'x.png', { type: 'image/png' }));
  dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, cancelable: true }));
});
await until(() => window.dars.hub.state.t.shots[4].pic);
await shot('all-five');
await enter();
await shot('voice');
await phone.tap('[data-mic]');
await phone.waitForSelector('.mic.on');
await shot('recording');
await new Promise((r) => setTimeout(r, 1200));
await phone.tap('[data-mic]');
await until(() => window.dars.hub.state.t.shots[0].vo);
await seen((await t()).shots[0].vo);
await shot('voice-done');
await phone.click('[data-p="t-t.play-0"]');
await enter();
await teacher.click('.do [data-mic]');
await teacher.waitForSelector('.do [data-mic].danger');
await new Promise((r) => setTimeout(r, 1500));
await teacher.click('.do [data-mic]');
await until(() => window.dars.hub.state.t.shots[1].vo);
await teacher.selectOption('.where', '3');
await shot('title');
await say(phone, 'یاسین در تخت جمشید');
await until(() => window.dars.hub.state.t.title);
await shot('premiere');
await show.bringToFront();
const load = show.waitForEvent('download', { timeout: 90000 });
await show.click('[data-save]');
for (const [name, at] of out ? [['film-title', 2], ['film-1', 6], ['film-2', 11.5], ['film-3', 17], ['film-4', 22], ['film-end', 32.5]] : []) {
  await show.waitForFunction((x) => !window.dars.show.stage.film || window.dars.show.stage.film.t > x, at, { timeout: 60000 });
  await Promise.all([show.screenshot({ path: `${out}/${name}-show.png` }), phone.screenshot({ path: `${out}/${name}-phone.png` })]);
}
const film = await load;
const path = await film.path();
console.log('ok film', film.suggestedFilename(), (await stat(path)).size);
if (out) await film.saveAs(`${out}/${film.suggestedFilename()}`);
await teacher.bringToFront();
await teacher.frameLocator('iframe').locator('.stars5 [aria-label="۵ ستاره"]').click();
await shot('stars');
const paper = teacher.waitForEvent('download');
await teacher.click('.do [data-sheet]');
if (out) await (await paper).saveAs(`${out}/sheet.png`);
else await paper;
await enter();
await shot('brain');
await say(phone, 'انارک');
await until(() => window.dars.hub.state.t.bot);
await shot('kind');
await phone.click('[data-p="t-t.kind-0"]');
for (const x of ['همیشه اولش بگو «بیب بیب!»', 'اگه چیزی رو نمی‌دونی، بگو نمی‌دونم', 'به من بگو کاپیتان']) {
  await phone.waitForSelector('[data-send="t.rule"]');
  const had = (await t()).rules.length;
  if (had === 1) await shot('rules');
  await say(phone, x);
  await until((k) => window.dars.hub.state.t.rules.length > k, had);
}
await shot('awake');
await say(phone, 'تخت جمشید رو کی ساخت؟');
await until(() => window.dars.hub.state.t.ans);
assert.match(calls.at(-1)[1].system, /کاپیتان/);
await shot('answer');
// the phone comes back after a break: it fetches everything again
await phone.reload();
await phone.waitForFunction(() => window.dars?.show.state);
await teacher.selectOption('.where', '1');
for (const s of (await t()).shots.filter((x) => x.pic !== 'ready')) await phone.waitForFunction((x) => window.dars.show.pictures.all.get(x)?.image, s.pic);
// the teacher window too
await teacher.reload();
await until(() => window.dars?.hub.line?.ws.readyState === 1);
assert.equal((await t()).title, 'یاسین در تخت جمشید');
assert.ok(await teacher.evaluate(async () => (await window.dars.hub.media(window.dars.hub.state.t.cast))?.size > 1000));
assert.deepEqual(errors.filter((e) => !/WebGL|GPU/.test(e)), []);
console.log('RESULT=OK');
await browser.close();
server.close();
