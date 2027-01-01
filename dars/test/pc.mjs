// Builds the computer and the game with real hands, in three windows, with 3D.
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/pc.mjs [folder for pictures]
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
const press = (page, action) => page.locator(`[data-act='${JSON.stringify(action)}']`).first().dispatchEvent('click');
const next = () => teacher.keyboard.press('ArrowLeft');

// ---- the call starts on the map, then comes the time machine (played by test/film.mjs); there the phone may press at once ----
await teacher.selectOption('.which', 'time');
await teacher.waitForFunction(() => window.dars.hub.state.lesson === 'time');
await same('t-hello');
const now = () => teacher.evaluate(() => window.dars.hub.state);
assert.equal((await now()).lesson, 'time');
assert.equal((await now()).turn, true);
await teacher.selectOption('.which', 'box');
await teacher.waitForFunction(() => window.dars.hub.state.lesson === 'box');
assert.equal((await now()).turn, true); // he builds with his own hands
await same('1-empty');
const c = (type, rest) => ({ type: `c.${type}`, ...rest });
const until = (test, arg) => teacher.waitForFunction(test, arg);
await press(phone, c('power'));
await until(() => window.dars.hub.state.c.on);
await same('1-dead');
// Yasin carries a part on the phone; the others see it move; over the case it goes in
const carry = async (page, id, drop) => {
  await page.waitForTimeout(900);
  const from = await page.locator(`.tag[data-id="${id}"] span`).boundingBox();
  const to = await page.evaluate((d) => window.dars.show.stage.toScreen(d ? [0, 0.3, 1] : [0, 3.4, 1]), drop);
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 5 });
  await page.mouse.move(to.x, to.y, { steps: 5 });
  return to;
};
await carry(phone, 'psu', true);
await show.waitForFunction(() => window.dars.show.stage.carried?.id === 'psu');
await phone.mouse.up();
await until(() => window.dars.hub.state.c.in.join() === 'psu');
await show.waitForFunction(() => !window.dars.show.stage.carried);
await carry(show, 'board', false); // let go beside the case: nothing happens
await show.mouse.up();
await show.waitForTimeout(300);
assert.deepEqual((await now()).c.in, ['psu']);
await carry(show, 'board', true);
await show.mouse.up();
await until(() => window.dars.hub.state.c.in.length === 2);
await press(show, c('put', { id: 'cpu' })); // a press is enough, too
await press(teacher, c('power'));
await until(() => window.dars.hub.state.c.on);
await same('1-hot');
await phone.waitForFunction(() => window.dars.show.stage.cooked && document.querySelector('.panel h1').textContent.includes('خاموش'), null, { timeout: 30000 });
for (const id of ['cooler', 'ram', 'gpu', 'ssd']) await press(teacher, c('put', { id }));
await press(phone, c('power'));
await same('1-alive');
await next();
await same('2-hero');
// he draws with his finger
await press(phone, c('hero', { i: -1 }));
await until(() => /^A+$/.test(window.dars.hub.state.c.game.h));
await phone.waitForTimeout(1500);
const sheet = await phone.evaluate(() => {
  const s = window.dars.show.stage;
  const at = (fx, fy) => s.toScreen([-5.6 + ((300 + fx * 680) / 1280 - 0.5) * 5.32, 0.57 + (0.5 - (20 + fy * 680) / 720) * 2.99, -1.317]);
  return [at(0.03, 0.03), at(0.97, 0.97)];
});
await phone.mouse.move(sheet[0].x, sheet[0].y);
await phone.mouse.down();
await phone.mouse.move(sheet[1].x, sheet[1].y, { steps: 12 });
await phone.mouse.up();
await until(() => !/^A+$/.test(window.dars.hub.state.c.game.h));
await phone.waitForTimeout(400);
const drawn = (await now()).c.game.h;
assert.equal([...drawn].filter((x) => x !== 'A').length, 16, 'one dot in every row');
await same('2-drawn');
await next();
for (let i = 0; i < 6; i++) await press(i % 2 ? phone : show, c('rule', { i }));
await until(() => window.dars.hub.state.c.game.r === 63);
await same('3-rules');
await press(phone, c('play'));
await until(() => window.dars.hub.state.c.run);
await phone.waitForFunction(() => window.dars.show.state.c.run);
await phone.mouse.click(sheet[0].x + 60, sheet[1].y - 60); // he touches first
await until(() => window.dars.hub.state.c.run?.by && window.dars.hub.state.c.run.w === 0);
await show.waitForFunction(() => window.dars.show.stage.view?.things.length > 0, null, { timeout: 20000 }); // the big monitor sees his game
await show.waitForFunction(() => window.dars.show.stage.view.x < 0.4);
assert.equal(await show.evaluate(() => window.dars.show.game), null, 'only one device counts');
await phone.evaluate(() => (window.dars.show.game.lives = 0));
await until(() => window.dars.hub.state.c.end?.score !== undefined && !window.dars.hub.state.c.run);
await same('3-done');
await next();
await press(show, c('cut'));
await same('4-cut');
await press(phone, c('back'));
await same('4-lost');
await press(phone, c('redo'));
await press(phone, c('save'));
await press(phone, c('cut'));
await press(phone, c('back'));
await same('4-back');
assert.equal((await now()).c.game.h, drawn, 'his drawing is back');
await next();
await phone.fill('.panel [name=q]', 'پیتزاخور');
await phone.keyboard.press('Enter');
await until(() => window.dars.hub.state.c.name === 'پیتزاخور');
await same('5-name');
// a phone that loses the line is right again when it is back
await mobile.setOffline(true);
await phone.evaluate(() => window.dars.link.line.ws.close());
await press(show, c('play'));
await show.waitForFunction(() => window.dars.show.state.c.run);
await show.keyboard.press('ArrowLeft');
await until(() => window.dars.hub.state.c.run?.w === 1 && window.dars.hub.state.s === 4);
await show.evaluate(() => Object.assign(window.dars.show.game, { score: 9, lives: 0 }));
await until(() => window.dars.hub.state.c.best[1] === 9);
await mobile.setOffline(false);
await same('5-end');
// the link is the game
const gift = await phone.evaluate(async () => { let u; navigator.share = async (x) => (u = x.url); document.querySelector('[data-gift]').click(); await new Promise((r) => setTimeout(r, 100)); return u; });
const friend = await mobile.newPage();
friend.on('pageerror', (e) => assert.fail(e.message));
await friend.goto(gift);
assert.equal(await friend.textContent('h1'), 'پیتزاخور');
await friend.click('[data-start]');
await friend.waitForFunction(() => window.dars.game.things.length > 0);
assert.equal(await friend.evaluate(() => window.dars.game.cfg.h), drawn);
await friend.evaluate(() => (window.dars.game.lives = 0));
await friend.waitForFunction(() => window.dars.game.over);
if (out) await friend.screenshot({ path: `${out}/gift.png` });
await friend.close();
await teacher.click('[data-leave]');
await until(() => window.dars.hub.state.lesson === 'bits');
assert.deepEqual(errors.filter((x) => !x.includes('ERR_INTERNET_DISCONNECTED')), []); // it was offline on purpose
console.log('RESULT=OK pc');
await browser.close();
server.close();
