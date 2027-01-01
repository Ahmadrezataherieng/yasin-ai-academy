// The six short lessons of src/lang/ with a real finger, in three windows (about 40 s).
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/lang.mjs [folder for pictures]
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
// a finger on a thing of the picture, by its name in the scene
const touch = async (id) => {
  await new Promise((r) => setTimeout(r, 900)); // it may still be moving
  const p = await phone.evaluate((id) => {
    const { stage } = window.dars.show;
    const at = Array.isArray(id) ? id : (({ x, y }) => [x, y])(stage.plan.items.find((i) => i.id === id));
    return stage.toScreen([...at, 0.17]);
  }, id);
  await phone.touchscreen.tap(p.x, p.y);
};
const press = (text) => phone.locator('.panel .btn', { hasText: text }).first().tap();
const write = async (text) => (await phone.fill('[name=q]', text), await phone.locator('.panel form button').tap());
const now = () => teacher.evaluate(() => window.dars.hub.state.l);
const until = async (test, label) => {
  for (let i = 0; !test(await now()); i++) {
    assert.ok(i < 50, `${label} ${JSON.stringify(await now())} ${errors.join()}`);
    await new Promise((r) => setTimeout(r, 100));
  }
  await same(label);
};
const page = (s) => teacher.evaluate((s) => window.dars.hub.dispatch({ type: 'go', s }), s);
const lesson = (id) => teacher.selectOption('.which', id);

await lesson('words');
await touch('sc');
await until((l) => l.cut, 'cut');
await write('سلام دوستم');
await until((l) => l.own && l.text === 'سلام دوستم', 'own sentence');
await page(2);
await touch([2.5, 2]);
await until((l) => l.at.tea?.[0] > 75 && l.at.tea[1] > 70, 'tea on the map');
await touch('tea');
await until((l) => l.sel === 'tea', 'taken again');
await touch([-2, -2]);
await until((l) => l.at.tea[0] < 30 && l.sel === null, 'moved');

await lesson('heat');
await touch('e1');
await until((l) => l.out.length === 1, 'dice');
await page(1);
await press('یخ');
await press('بیست بار');
await until((l) => l.n?.[0] > 15, 'cold');

await lesson('bug');
await touch('s4');
await touch('s0');
await until((l) => l.list[0] === 0, 'lines changed places');
await page(2);
await touch('k10');
await until((l) => l.seen.includes(10), 'ten years');
await phone.locator('[data-p="l.sign->="]').tap();
await until((l) => l.sign === '>=', 'sign');
await page(4);
for (let i = 0; i < 4; i++) await touch('v2');
await touch('out');
await until((l) => l.caught, 'caught');

await lesson('agent');
await touch('doer');
await until((l) => l.b, 'doer');
await page(4);
await write('کوله‌ام رو یادم بنداز');
await touch('days');
await press('بعد از ده قدم');
await press('روشنش کن');
await until((l) => l.on, 'his agent');

await lesson('zoo');
await touch('a2');
await touch('b2');
await until((l) => l.got.includes(2), 'pair');
await touch('a0');
await touch('b1');
await until((l) => l.miss && l.got.length === 1, 'wrong pair');

await lesson('safe');
await write('سلام، من سنگم');
await until((l) => l.text === 'سلام، من سنگم', 'stone');
await page(3);
await press('بخون');
await touch('p2');
await until((l) => l.spot === 2, 'trap');
// a reload of the teacher window keeps the place
await teacher.reload();
await teacher.waitForFunction(() => window.dars?.hub.state);
views.preview = teacher.frames().at(-1);
delete views.show; // it belongs to the old page
await views.preview.waitForFunction(() => window.dars?.show.state);
await until((l) => l.spot === 2, 'after a reload');
assert.deepEqual(errors.filter((e) => !/no-ai|404/.test(e)), []);
console.log('RESULT=OK');
await browser.close();
server.close();
