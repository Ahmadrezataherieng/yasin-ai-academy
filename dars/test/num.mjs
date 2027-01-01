// The numbers lesson with real hands, in three windows, with 3D, up to his card.
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/num.mjs [folder for pictures]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { forPhones } from '../src/state.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });
const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html)).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const relay = process.env.RELAY ?? 'http://127.0.0.1:8787';

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const watch = (page, name) => {
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
};
const laptop = await browser.newContext({ viewport: { width: 1366, height: 700 }, permissions: ['clipboard-read', 'clipboard-write'] });
const mobile = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });

await laptop.addInitScript(() => (window.DARS_AI = '/no-ai')); // the real painter stays out of it
const teacher = await laptop.newPage();
watch(teacher, 'teacher');
await teacher.goto(`${base}#teacher&relay=${relay}`);
const [show] = await Promise.all([teacher.waitForEvent('popup'), teacher.click('[data-open]')]);
watch(show, 'show');
await show.waitForFunction(() => window.dars?.show.state);
await teacher.waitForFunction(() => window.dars.hub.link && window.dars.hub.line?.ws.readyState === 1);
const link = await teacher.evaluate(() => window.dars.hub.link);
const phone = await mobile.newPage();
watch(phone, 'phone');
await phone.goto(base + '#' + link.split('#')[1]);
await phone.click('.door button');
await phone.waitForFunction(() => window.dars?.show.state);

const views = { show, phone, preview: teacher.frames()[1] };
const state = (page) => page.evaluate(() => JSON.stringify(window.dars.show.state));
async function same(label) {
  const truth = async (name) => {
    const all = await teacher.evaluate(() => window.dars.hub.state);
    return JSON.stringify(name === 'phone' ? forPhones(all) : all);
  };
  for (const [name, page] of Object.entries(views)) {
    for (let i = 0, want; (await state(page)) !== (want = await truth(name)); i++) {
      assert.ok(i < 60, `${label}: ${name} shows ${await state(page)} instead of ${want} ${errors.join()}`);
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  if (out) {
    await new Promise((r) => setTimeout(r, 2200));
    await Promise.all([teacher, show, phone].map((p, i) => p.screenshot({ path: `${out}/${label}-${['teacher', 'show', 'phone'][i]}.png` })));
  }
  console.log('ok', label);
}
// a finger on a thing of the 3D world
const touch = async (point) => {
  await new Promise((r) => setTimeout(r, 1200)); // it may still be moving
  const p = await phone.evaluate((name) => {
    const { stage } = window.dars.show;
    const at = name.lamp !== undefined ? [stage.lamps[name.lamp].x, stage.lamps[name.lamp].y, 0] : name.weight !== undefined ? [stage.weights[name.weight].position.x, stage.weights[name.weight].position.y + 0.3, 0] : [stage.phones[name.phone].home, 0, 0];
    return stage.toScreen(at);
  }, point);
  await phone.touchscreen.tap(p.x, p.y);
};
const press = (text) => phone.locator('.panel .btn', { hasText: text }).first().tap();
const now = () => teacher.evaluate(() => window.dars.hub.state.n);
const until = async (test, label) => {
  for (let i = 0; !test(await now()); i++) {
    assert.ok(i < 50, `${label} ${JSON.stringify(await now())} ${errors.join()}`);
    await new Promise((r) => setTimeout(r, 100));
  }
  await same(label);
};
const page = (s) => teacher.evaluate((s) => window.dars.hub.dispatch({ type: 'go', s }), s);

await teacher.selectOption('.which', 'num');
await touch({ lamp: 0 });
await until((n) => n.v === 1, 'lamp');
await press('۲ رو نشون');
await phone.locator('[data-p="n.try-3"]').tap();
await until((n) => n.t === 3, 'hole');
await phone.locator('[data-p="n.try-2"]').tap();
await press('همین درسته');
await until((n) => n.w.length === 2, 'kept');
await page(2);
await touch({ weight: 2 });
await until((n) => n.v === 4, 'weight up');
await touch({ weight: 0 });
await until((n) => n.v === 5, 'level');
await touch({ weight: 0 });
await until((n) => n.v === 4, 'weight down');
await page(4);
await touch({ lamp: 7 });
await until((n) => n.v === 128, 'lamp 128');
await page(5);
await touch({ lamp: 23 });
await until((n) => n.rgb[2] === 128, 'blue');
await page(6);
await press('تاش کن');
await until((n) => n.h === 1, 'paper');
await page(7);
await touch({ phone: 2 });
await until((n) => n.hit === 2, 'fake');
await page(9);
await phone.fill('[name=q]', '۲۰۲');
await phone.locator('.panel form button').tap();
await until((n) => n.id === 202, 'card');
await phone.evaluate(() => (navigator.canShare = undefined));
for (const [name, p, button] of [['phone', phone, '[data-numcard]'], ['teacher', teacher, '.do [data-numcard]']]) {
  const [file] = await Promise.all([p.waitForEvent('download'), p.click(button)]);
  assert.equal(file.suggestedFilename(), 'kart-yasin.png');
  if (out) await file.saveAs(`${out}/kart-${name}.png`);
}
assert.deepEqual(errors.filter((e) => !/no-ai|404/.test(e)), []);
console.log('OK');
await browser.close();
server.close();
