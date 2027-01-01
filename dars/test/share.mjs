// His computer screen on Yasin's phone, over good, weak and filtered lines.
//   wrangler dev -c relay/wrangler.jsonc --port 8787, then: node test/share.mjs [folder for pictures]
//   ONLY=video and ONLY=plain run its two halves, also side by side
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { connect, createServer as tcp } from 'node:net';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');

const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });
const html = await readFile(new URL('../index.html', import.meta.url));
const site = `<!doctype html><title>site-to-show</title><meta charset="utf-8"><style>body{margin:0;padding:20px 40px;font:13px/1.6 sans-serif;columns:3;color:#222}h2{color:#1f62c4;font-size:17px}code{background:#eef;color:#a01a5f}</style>
${Array.from({ length: 90 }, (_, i) => `<h2>Part ${i}: a path is an address</h2><p>Every file number ${i * 37} has a place. <code>C:\\Users\\${i}\\notes.txt</code> is one path, and /home/${i}/a.py is another. Small letters such as il1 and O0 must stay readable.</p>`).join('')}`;
const pages = createServer((req, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(req.url === '/site' ? site : html)).listen(0);
const base = `http://127.0.0.1:${pages.address().port}/`;
const RELAY = new URL(process.env.RELAY ?? 'http://127.0.0.1:8787');

// The way to Iran: a line with so many bytes a second and so many ms, which can also refuse sockets.
const way = { rate: Infinity, lag: 0, noSockets: false, bytes: 0 };
const all = new Set();
const line = tcp((near) => {
  const far = connect(+RELAY.port, RELAY.hostname);
  all.add(near);
  near.setNoDelay(true), far.setNoDelay(true);
  near.on('error', () => far.destroy()), far.on('error', () => near.destroy());
  near.on('close', () => (all.delete(near), far.destroy())), far.on('close', () => setTimeout(() => near.destroy(), way.lag));
  near.on('data', (d) => {
    if (way.noSockets && /upgrade: websocket/i.test(d.toString('latin1'))) return near.destroy();
    setTimeout(() => far.destroyed || far.write(d), way.lag);
  });
  let at = 0;
  far.on('data', (d) => {
    way.bytes += d.length;
    at = Math.max(at, Date.now()) + (d.length / way.rate) * 1000;
    if (at - Date.now() > 300) far.pause(), setTimeout(() => far.resume(), at - Date.now() - 200); // a real line pushes back
    setTimeout(() => near.destroyed || near.write(d), at - Date.now() + way.lag);
  });
}).listen(0);

const browser = await chromium.launch({ channel: 'chromium', args: ['--disable-3d-apis', '--auto-select-tab-capture-source-by-title=site-to-show'] });
const errors = [];
const watch = (page, name) => page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
const laptop = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await laptop.addInitScript(() => (window.DARS_AI = '/no-ai'));
const shown = await laptop.newPage();
await shown.goto(`${base}site`);
const teacher = await laptop.newPage();
watch(teacher, 'teacher');
await teacher.goto(`${base}#teacher&relay=${RELAY.origin}`);
await teacher.waitForFunction(() => window.dars.hub.line?.ws.readyState === 1);
const room = (await teacher.evaluate(() => window.dars.hub.link)).match(/y=([0-9a-f]{16})/)[1];

async function newPhone(change) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  if (change) await context.addInitScript(change);
  const phone = await context.newPage();
  watch(phone, 'phone');
  await phone.goto(`${base}#y=${room}&relay=http://127.0.0.1:${line.address().port}`);
  await phone.click('.door button');
  return phone;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const stats = () => teacher.evaluate(() => document.querySelector('.share').stats());

/** How far the phone's picture is from the real page (PSNR in dB; above 34 small text looks the same). */
async function likeness(phone) {
  const real = (await shown.screenshot()).toString('base64');
  return phone.evaluate(async (real) => {
    const c = document.querySelector('.screen canvas');
    const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${real}`)).blob());
    const g = new OffscreenCanvas(c.width, c.height).getContext('2d');
    g.drawImage(img, 0, 0, c.width, c.height);
    const a = g.getImageData(0, 0, c.width, c.height).data;
    const b = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let sum = 0;
    for (let i = 0; i < a.length; i += 4) for (let k = 0; k < 3; k++) sum += (a[i + k] - b[i + k]) ** 2;
    return 10 * Math.log10(65025 / (sum / (a.length * 0.75)));
  }, real);
}
async function becomes(phone, db, label, ms = 25000) {
  const t = Date.now();
  let got;
  while ((got = await likeness(phone)) < db) {
    assert.ok(Date.now() - t < ms, `${label}: only ${got.toFixed(1)} dB`);
    await wait(150);
  }
  console.log('ok', label, `${got.toFixed(1)} dB after ${Date.now() - t} ms`);
  if (out) await writeFile(`${out}/${label.replace(/\W+/g, '-')}.png`, Buffer.from((await phone.evaluate(() => document.querySelector('.screen canvas').toDataURL('image/png'))).split(',')[1], 'base64'));
}
/** He scrolls for some seconds. How many pictures came, and how late was the phone? */
async function scroll(phone, label, seconds = 6) {
  const [n, bytes] = [(await stats()).n, way.bytes];
  await shown.evaluate((s) => {
    const end = performance.now() + s * 1000;
    let way = 9;
    const step = () => (scrollBy(0, (way = scrollY + innerHeight + 9 > document.body.scrollHeight ? -9 : scrollY < 9 ? 9 : way)), performance.now() < end && setTimeout(step, 33));
    step();
  }, seconds);
  let late = 0;
  const shot = [];
  for (let i = 0; i < seconds; i++) {
    await wait(1000);
    const s = await stats();
    late = Math.max(late, s.delay);
    shot.push(s.q);
  }
  const s = await stats();
  console.log('  ', label, `${((s.n - n) / seconds).toFixed(1)} pictures/s, at most ${Math.round(late)} ms late, quality ${shot.join()}, ${Math.round((way.bytes - bytes) / seconds / 1000)} kB/s`);
  if (out) await phone.screenshot({ path: `${out}/${label}-moving.png` });
  return { late, n: s.n - n };
}

const numbers = () => teacher.waitForFunction(() => document.querySelector('.share').stats()?.delay != null);
if (process.env.ONLY !== 'plain') {
// ---- a good line ----
const phone = await newPhone();
await teacher.click('[data-share]');
await phone.waitForSelector('.screen', { timeout: 6000 }).catch(async (e) => { throw Error(await teacher.evaluate(() => document.querySelector('.share').innerText) + errors.join()); });
await shown.bringToFront(); // the teacher window is hidden from now on, as in real life
await becomes(phone, 34, 'good line');
await numbers();
await scroll(phone, 'good line');
await becomes(phone, 34, 'good line after scrolling');
await teacher.setViewportSize({ width: 1366, height: 700 });
assert.equal(await teacher.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
if (out) await teacher.screenshot({ path: `${out}/teacher.png` });

// ---- bigger with the fingers ----
const scale = () => phone.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.screen canvas')).transform).a);
await phone.setViewportSize({ width: 390, height: 780 });
await wait(300);
if (out) await phone.screenshot({ path: `${out}/upright.png` });
await phone.setViewportSize({ width: 844, height: 390 });
await wait(300);
const small = await scale();
await phone.touchscreen.tap(300, 200);
await phone.touchscreen.tap(300, 200);
assert.ok((await scale()) > small * 2, 'two taps make it bigger');
if (out) await phone.screenshot({ path: `${out}/bigger.png` });
await phone.tap('[data-zoom="0.667"]');
await phone.tap('[data-zoom="0.667"]');
await phone.tap('[data-zoom="0.667"]');
assert.equal(await scale(), small, 'and back to the whole screen');

// ---- weak: 0.5 Mbit/s, 300 ms there and back ----
Object.assign(way, { rate: 62000, lag: 150 });
const weak = await scroll(phone, 'weak line', 10);
assert.ok(weak.late < 4500, 'a weak line must not pile up');
assert.ok(weak.n >= 5, 'it still moves');
await becomes(phone, 34, 'weak line when it stands still');

// ---- the line breaks ----
for (const s of all) s.destroy();
await shown.evaluate(() => scrollTo(0, 300));
await becomes(phone, 34, 'after a broken line');

// ---- hold, then go on ----
Object.assign(way, { rate: Infinity, lag: 20 });
await teacher.evaluate(() => document.querySelector('[data-share-hold]').click());
await wait(300);
await shown.evaluate(() => scrollTo(0, 900));
await wait(1500);
assert.ok((await likeness(phone)) < 30, 'on hold nothing new may be shown');
await teacher.evaluate(() => document.querySelector('[data-share-hold]').click());
await shown.evaluate(() => scrollTo(0, 901));
await becomes(phone, 34, 'after the hold');

// ---- stop: the phone is back in the lesson ----
await teacher.evaluate(() => document.querySelector('[data-share]').click());
await phone.waitForSelector('.screen', { state: 'detached' });
await phone.context().close();

}

// ---- a phone without the decoder, then one whose line refuses sockets ----
if (process.env.ONLY !== 'video') for (const [label, change, blocked] of [['old phone', () => delete window.VideoDecoder, false], ['sockets blocked', undefined, true]]) {
  way.noSockets = blocked;
  const other = await newPhone(change);
  await teacher.evaluate(() => scrollTo(0, 0));
  await teacher.bringToFront();
  await teacher.click('[data-share]');
  await other.waitForSelector('.screen', { timeout: 20000 });
  await shown.bringToFront();
  await shown.evaluate(() => scrollTo(0, 0));
  await becomes(other, 32, label);
  await shown.evaluate(() => scrollTo(0, 500));
  await becomes(other, 32, `${label} follows`);
  await teacher.evaluate(() => document.querySelector('[data-share]').click());
  await other.waitForSelector('.screen', { state: 'detached', timeout: 20000 });
  await other.context().close();
}
assert.deepEqual(errors, []);
console.log('RESULT=OK share');
await browser.close();
process.exit(0);
