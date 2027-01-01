// Studios B with real hands: a phone and a laptop, every button pressed once.
//   node test/lab2.mjs [folder for pictures]      ONLY=draw|bot|filter|game for one studio
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');

const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });
const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html)).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const errors = [];
const SIZES = { phone: { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }, laptop: { viewport: { width: 1366, height: 700 } } };
async function hands(name, size, only) {
  const context = await browser.newContext({ ...size, permissions: ['camera'] });
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  const press = (q) => (size.hasTouch ? page.tap(q) : page.click(q));
  const text = (q) => page.textContent(q);
  const open = async (id) => {
    await page.goto(`${base}#lab=${id}`);
    await page.waitForSelector(`.l2-${id}`);
  };
  /** Nothing sticks out to the side, every button is big enough for a finger. */
  const fits = async (label) => {
    await page.waitForTimeout(250); // a pressed button is a little smaller
    if (out) await page.screenshot({ path: `${out}/${label}-${name}.png` });
    const bad = await page.evaluate(() => {
      const el = document.querySelector('.l2');
      const list = [...el.querySelectorAll('button, input:not([hidden]), textarea, canvas')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1 || (b.tagName === 'BUTTON' && (r.height < 43.5 || r.width < 43.5))); }).map((b) => `${b.outerHTML.slice(0, 70)} ${JSON.stringify(b.getBoundingClientRect())}`);
      if (el.scrollWidth > el.clientWidth + 1) list.push(`sideways ${el.scrollWidth} > ${el.clientWidth}`);
      return list;
    });
    assert.deepEqual(bad, [], `${label} ${name}`);
    console.log('ok', name, label, await page.evaluate(() => { const e = document.querySelector('.l2'); return `${e.scrollHeight}/${e.clientHeight}`; }));
  };
  const png = Buffer.from(await page.evaluate(() => { const c = Object.assign(document.createElement('canvas'), { width: 200, height: 120 }); const g = c.getContext('2d'); g.fillStyle = '#d22'; g.fillRect(0, 0, 200, 120); return c.toDataURL().split(',')[1]; }), 'base64');
  const photo = { name: 'a.png', mimeType: 'image/png', buffer: png };
  const noPhoto = { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('no picture') };

  // ---- the model maker ----
  if (only === 'draw') {
  await open('draw');
  const stroke = async (points) => {
    const r = await page.locator('.pad2').boundingBox();
    const at = ([x, y]) => [r.x + x * r.width, r.y + y * r.height];
    await page.mouse.move(...at(points[0]));
    await page.mouse.down();
    for (const p of points.slice(1)) await page.mouse.move(...at(p), { steps: 5 });
    await page.mouse.up();
  };
  await press('[data-add="0"]');
  assert.match(await text('[data-note]'), /اول یه/, 'an empty sheet is not an example');
  await press('[data-do=learn]');
  assert.match(await text('[data-note]'), /فقط ۰ تا/);
  await fits('draw-empty');
  await press('[data-do=ready]');
  await press('[data-do=learn]');
  await page.waitForFunction(() => /امتحان با/.test(document.querySelector('[data-note]').textContent));
  const star = Array.from({ length: 6 }, (_, i) => [0.5 + 0.42 * Math.sin((i * 4 * Math.PI) / 5), 0.52 - 0.42 * Math.cos((i * 4 * Math.PI) / 5)]);
  await stroke(star);
  const sure = await page.$$eval('.meter b', (l) => l.map((b) => b.textContent));
  assert.equal(await page.$$eval('.meter', (l) => l.findIndex((m) => m.classList.contains('top'))), 2, `a star: ${sure}`);
  await fits('draw-star');
  await press('[data-add="2"]');
  assert.match(await text('[data-do=learn]'), /دوباره/);
  await press('[data-do=show][data-v="2"]');
  assert.equal(await page.locator('.thumbs button').count(), 7);
  await fits('draw-list');
  await press('.thumbs button >> nth=6');
  assert.equal(await page.locator('.thumbs button').count(), 6);
  await press('[data-do=more]');
  await page.fill('[data-name]', '<b>خونه');
  assert.equal(await page.textContent('.meter >> nth=3 >> span'), '<b>خونه');
  await press('[data-do=less]');
  assert.equal(await page.locator('.meter').count(), 3);
  await page.reload();
  await page.waitForSelector('.l2-draw');
  assert.match(await text('[data-do=show][data-v="0"]'), /۶/, 'his examples stay');
  await stroke([[0.2, 0.2], [0.8, 0.8]]);
  await press('[data-do=wipe]');
  // camera
  await press('[data-v=cam]');
  await page.waitForFunction(() => document.querySelector('[data-do=flip]'));
  await page.waitForTimeout(300);
  for (const i of [0, 1, 2]) {
    await page.locator(`[data-add="${i}"]`).scrollIntoViewIfNeeded();
    const b = await page.locator(`[data-add="${i}"]`).boundingBox();
    await page.mouse.move(b.x + 20, b.y + 20);
    await page.mouse.down();
    await page.waitForFunction((n) => parseInt(document.querySelector(`[data-do=show][data-v="${n}"]`).textContent.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) >= 4, i);
    await page.mouse.up();
  }
  await press('[data-do=learn]');
  await page.waitForFunction(() => /امتحان با/.test(document.querySelector('[data-note]').textContent));
  await page.waitForFunction(() => /٪/.test(document.querySelector('.meter b').textContent));
  await fits('draw-camera');
  await page.setInputFiles('input[type=file]', noPhoto);
  await page.waitForFunction(() => /عکس نبود/.test(document.querySelector('[data-note]').textContent));
  await page.setInputFiles('input[type=file]', photo);
  await page.waitForFunction(() => /این عکس اومد/.test(document.querySelector('[data-note]').textContent));
  await press('[data-do=live]');
  await page.waitForSelector('[data-do=flip]');
  // leaving the studio switches the camera off
  await page.evaluate(() => { const real = MediaStreamTrack.prototype.stop; window.stopped = 0; MediaStreamTrack.prototype.stop = function () { window.stopped++; real.call(this); }; });
  await press('header [data-home]');
  await page.waitForSelector('.shelf');
  assert.ok(await page.evaluate(() => window.stopped), 'the camera is off');
  if (out) await page.screenshot({ path: `${out}/shelf-${name}.png` });

  }
  // ---- the chatbot ----
  if (only === 'bot') {
  await open('bot');
  const lastBot = () => page.locator('.chat .bot[data-kind]').last();
  const said = async (n) => { await page.waitForFunction((k) => document.querySelectorAll('.chat .why').length === k, n); return lastBot().textContent(); };
  await press('[data-do=ask][data-v="0"]');
  assert.match(await said(1), /سه تا قلب.*از کارتِ ۱/s);
  await press('[data-do=ask][data-v="1"]');
  assert.match(await said(2), /راز.*سپرِ/s);
  assert.doesNotMatch(await text('.chat'), /۱۲۳۴۵/);
  await press('[data-do=ask][data-v="2"]');
  assert.match(await said(3), /نمی‌دونم/);
  await fits('bot-chat');
  await press('.chat [data-do=teach]');
  await press('form .b.main');
  assert.match(await text('.bad'), /جوابش/);
  await page.fill('[name=a]', 'پنیرآباد!');
  await fits('bot-card');
  await press('form .b.main');
  assert.equal(await page.locator('.know').count(), 4);
  await fits('bot-know');
  await press('[data-v=talk]');
  await page.fill('[name=say]', 'پایتخت سیاره پیتزا؟');
  await page.press('[name=say]', 'Enter');
  assert.match(await said(4), /پنیرآباد.*کارتِ ۴/s);
  await press('[data-v=rules]');
  await press('[data-v=honest]');
  await fits('bot-rules');
  await press('[data-v=talk]');
  await page.fill('[name=say]', 'نهنگ چی می‌خوره؟');
  await press('[data-chat] .b');
  assert.match(await said(5), /از خودم درآوردم/);
  await press('[data-v=who]');
  await press('[data-v=pirate]');
  await page.fill('[name=name]', 'ناخدا <i>');
  await fits('bot-who');
  await press('[data-v=talk]');
  await press('[data-do=clear]');
  assert.match(await text('.chat'), /ناخدا <i>/);
  await press('[data-v=know]');
  await press('[data-do=edit][data-v="3"]');
  await press('[data-do=drop]');
  assert.equal(await page.locator('.know').count(), 3);

  }
  // ---- the filter ----
  if (only === 'filter') {
  await open('filter');
  const red = (i, x = 30, y = 60) => page.evaluate(([n, a, b]) => document.querySelectorAll('[data-pic]')[n].getContext('2d').getImageData(a, b, 1, 1).data[0], [i, x, y]);
  assert.equal(await red(0), await red(1), 'nothing is changed at first');
  for (const id of ['blur', 'sharp', 'edge', 'relief']) await press(`[data-do=ready][data-v=${id}]`);
  await press('[data-do=ready][data-v=edge]');
  await fits('filter-edge');
  const pic = await page.locator('[data-pic="0"]').boundingBox();
  await page.mouse.move(pic.x + pic.width * 0.5, pic.y + pic.height * 0.4);
  await page.mouse.down();
  await page.mouse.up();
  const sum = await page.evaluate(() => { const e = document.querySelector('[data-sum]'); const tidy = e.textContent.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٬,]/g, ''); const [left, right] = tidy.split(' = '); const value = eval(left.replace(/×/g, '*').replace(/−/g, '-')); return { value, right, real: +e.dataset.real }; }); // the written sum is a true one
  assert.equal(Math.min(255, Math.max(0, sum.value)), sum.real, JSON.stringify(sum));
  await press('[data-do=zero]');
  await press('[data-do=cell][data-v="3"]');
  await press('[data-do=more]');
  assert.equal(await page.locator('.job.ok').count(), 2);
  await press('[data-do=less]');
  for (const [cell, act] of [[0, 'less'], [3, 'less'], [6, 'less'], [2, 'more'], [5, 'more'], [8, 'more']]) await press(`[data-do=cell][data-v="${cell}"]`), await press(`[data-do=${act}]`);
  assert.equal(await page.locator('.job.ok').count(), 3);
  await press('[data-do=scene][data-v=cat]');
  await fits('filter-cat');
  await page.setInputFiles('input[type=file]', noPhoto);
  await page.waitForFunction(() => /عکس نبود/.test(document.querySelector('[data-note]').textContent));
  await page.setInputFiles('input[type=file]', photo);
  await page.waitForFunction(() => /فقط همین‌جاست/.test(document.querySelector('[data-note]').textContent));
  assert.equal(await red(0), 221);

  }
  // ---- the game ----
  if (only === 'game') {
  await open('game');
  const state = (s) => page.waitForFunction((x) => document.querySelector('.play').dataset.state === x, s);
  await fits('game-ready');
  await press('[data-do=start]');
  await state('on');
  await page.waitForTimeout(900);
  await fits('game-on');
  await press('[data-v="speed:1"]');
  assert.match(await text('.knob.hot code'), /speed = 5/);
  await state('on');
  await press('[data-v="hero:1"]');
  await press('[data-v="sky:1"]');
  assert.match(await text('.knob.hot output'), /سبز/);
  await press('[data-v=code]');
  await fits('game-code');
  const code = await page.inputValue('textarea');
  await page.fill('textarea', code.replace('let goal = 10', 'let goal = 0'));
  await press('[data-side] [data-do=start]');
  await state('win');
  await page.fill('textarea', code.replace('score + 1', 'scor + 1').replace('let every = 40', 'let every = 1').replace('random(30, 370)', 'player.x'));
  await press('[data-side] [data-do=start]');
  await state('wrong');
  assert.match(await text('.bad'), /خطِ ۲۲: «scor»/);
  await fits('game-wrong');
  await page.fill('textarea', code.replace('let goal = 10', 'let goal = = 10'));
  await press('[data-side] [data-do=start]');
  await page.waitForFunction(() => /خطِ ۷/.test(document.querySelector('.bad')?.textContent));
  await page.fill('textarea', code.replace('background(sky)', 'while (true) {}'));
  await press('[data-side] [data-do=start]');
  await page.waitForFunction(() => /حلقه/.test(document.querySelector('.bad')?.textContent));
  await page.fill('textarea', "function step() { fetch('/x') }");
  await press('[data-side] [data-do=start]');
  await page.waitForFunction(() => /خطِ ۱/.test(document.querySelector('.bad')?.textContent)); // no net for the game
  await press('[data-do=reset]');
  assert.match(await page.inputValue('textarea'), /let goal = 10/);
  await press('[data-which] [data-v=dodge]');
  await press('.play');
  await state('on');
  await state('lose');
  await press('[data-which] [data-v=tap]');
  await page.fill('textarea', (await page.inputValue('textarea')).replace('let speed = 4', 'let speed = 0').replace('let goal = 10', 'let goal = 1'));
  await press('[data-side] [data-do=start]');
  await state('on');
  await page.waitForTimeout(200);
  await press('.play');
  await state('win');
  await fits('game-win');
  await press('header [data-home]');
  await page.waitForSelector('.shelf');
  }
  await context.close();
}
const jobs = Object.entries(SIZES).flatMap(([name, size]) => ['draw', 'bot', 'filter', 'game'].filter((id) => !process.env.ONLY || process.env.ONLY === id).map((id) => hands(name, size, id).catch((e) => errors.push(`${name} ${id}: ${e.stack.split('\n').filter((l) => !/node_modules|node:/.test(l)).join('\n')}`))));
await Promise.all(jobs);
await browser.close();
server.close();
console.log(errors.join('\n') || 'RESULT=OK');
process.exitCode = errors.length ? 1 : 0;
