// Plays the whole lesson with three windows: teacher, big monitor, Yasin's phone.
//   wrangler dev -c relay/wrangler.jsonc --port 8787   (local relay)
//   node test/browser.mjs [folder for pictures]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');

const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });
const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((_, res) => res.setHeader('Content-Type', 'text/html; charset=utf-8').end(html)).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const relay = process.env.RELAY ?? 'http://127.0.0.1:8787';

// Without pictures the 3D is switched off: quicker, and it checks the plain version too.
const browser = await chromium.launch({ args: out ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--disable-3d-apis'] });
const errors = [];
const watch = (page, name) => {
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
};
const laptop = await browser.newContext({ viewport: { width: 1366, height: 700 }, permissions: ['clipboard-read', 'clipboard-write'] });
const mobile = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });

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
  const truth = () => teacher.evaluate(() => JSON.stringify(window.dars.hub.state));
  for (const [name, page] of Object.entries(views)) {
    for (let i = 0, want; (await state(page)) !== (want = await truth()); i++) {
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

// ---- the call starts with the time machine; the green button (Enter) leads through it ----
await same('t-hello');
assert.equal(await teacher.evaluate(() => window.dars.hub.state.lesson), 'time');
const titles = [];
for (let i = 0; i < 60; i++) {
  const { lesson, t } = await teacher.evaluate(() => window.dars.hub.state);
  if (lesson === 'box') break;
  const title = await teacher.locator('.speech h2').first().textContent();
  if (titles.at(-1) !== title) titles.push(title);
  if (title === 'فیلم در پنج قدم') {
    await teacher.locator('[data-text="1"]').click();
    assert.match(await teacher.evaluate(() => navigator.clipboard.readText()), /cosy workshop/);
    await same('t-steps');
  }
  if (title === 'امتحانش کنیم') {
    await teacher.fill('.do [name="v"]', 'یه فیل گنده');
    await teacher.keyboard.press('Enter');
    await teacher.waitForFunction(() => window.dars.hub.state.t.ask === 'یه فیل گنده');
    await same('t-ask');
  }
  const open = ['where', 'who', 'does', 'cam', 'style'].find((k) => t.pr[k] === undefined);
  if (title.startsWith('کارگردانی')) await press(teacher, { type: 't.pick', k: open, i: 0 });
  else await teacher.keyboard.press('Enter');
  if (title === 'رسیدیم تخت جمشید') {
    // out of turn the phone does nothing, in its turn it builds
    await press(phone, { type: 't.do', v: 'bull' });
    await new Promise((r) => setTimeout(r, 300));
    assert.equal(await teacher.evaluate(() => window.dars.hub.state.t.m.no), 0);
    await press(teacher, { type: 'turn' });
    await phone.waitForFunction(() => window.dars.show.state.turn);
    await press(phone, { type: 't.do', v: 'bull' });
    await teacher.waitForFunction(() => window.dars.hub.state.t.m.no === 1);
    await press(teacher, { type: 'turn' });
  }
  if (title === 'صحنه آماده‌ست') await same('t-film');
}
console.log('ok', titles.length, 'beats of the time machine');
assert.equal(await teacher.evaluate(() => window.dars.hub.state.lesson), 'box');
await same('1-shut');
await press(show, { type: 'open' });
await same('1-open');
await next();
await same('2-riddle');
await press(show, { type: 'pick', id: 'gpu' }); // wrong
await same('2-wrong');
await press(show, { type: 'pick', id: 'ram' });
await same('2-ram');
await press(show, { type: 'back' });
// Yasin's phone may only act when it is his turn
await press(phone, { type: 'pick', id: 'gpu' });
await new Promise((r) => setTimeout(r, 400));
assert.equal(await teacher.evaluate(() => window.dars.hub.state.sel), null, 'the phone acted without its turn');
await press(teacher, { type: 'turn' });
await same('2-turn');
await press(phone, { type: 'pick', id: 'gpu' });
await teacher.waitForFunction(() => window.dars.hub.state.sel === 'gpu');
await same('2-gpu');
// the pointer arrives on the same thing
const box = await show.locator('.panel').boundingBox();
await show.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await phone.waitForSelector('.hand:not([hidden])');
await next();
await show.keyboard.press('d');
await show.keyboard.press('Backspace');
await teacher.waitForFunction(() => window.dars.hub.state.text === '' && window.dars.hub.state.s === 2);
await phone.locator('[data-p="kی"]').dispatchEvent('click');
await teacher.waitForFunction(() => window.dars.hub.state.text === 'ی');
await same('3-trip');
await next();
await press(teacher, { type: 'write', text: 'یاسین' });
await press(show, { type: 'save' });
await press(show, { type: 'cut' });
await same('4-cut');
await press(show, { type: 'on' });
await same('4-back');
await next();
await press(show, { type: 'raceStart' });
await teacher.waitForFunction(() => window.dars.hub.state.race);
for (let i = 0; i < 3; i++) {
  const right = await teacher.evaluate((n) => window.dars.hub.state.race.i === n && [...document.querySelectorAll('*')].length, i);
  assert.ok(right);
  await show.keyboard.press('2');
  await teacher.waitForFunction((n) => window.dars.hub.state.race.i === n + 1, i);
}
await same('5-race');
// a phone that loses the line is right again when it is back
await mobile.setOffline(true);
await phone.evaluate(() => window.dars.link.line.ws.close());
await teacher.waitForFunction(() => window.dars.hub.state.race.end, null, { timeout: 25000 });
await mobile.setOffline(false);
await same('5-end');
await press(show, { type: 'twist' });
await same('5-twist');
// the green button goes on to the third lesson; lamps can be painted from the phone
await teacher.keyboard.press('Enter');
await teacher.waitForFunction(() => window.dars.hub.state.lesson === 'bits');
await same('6-lamp');
await teacher.click('[data-s="4"]');
await press(phone, { type: 'b.pic', id: 'heart' });
await teacher.waitForFunction(() => window.dars.hub.state.b.pic[2] === 255);
await same('6-heart');
await teacher.click('[data-s="3"]');
await teacher.keyboard.press('A');
await teacher.fill('.do [name="v"]', 'BABA');
await teacher.keyboard.press('Enter');
await teacher.waitForFunction(() => window.dars.hub.state.b.word === 'BABA');
await same('6-word');
// the fourth lesson: chosen in the list, taught and drawn from the phone
await teacher.selectOption('.which', 'ai');
await teacher.fill('.do [name="v"]', 'پشمک');
await teacher.keyboard.press('Enter');
await teacher.waitForFunction(() => window.dars.hub.state.a.name === 'پشمک');
await teacher.click('[data-s="1"]');
for (const [i, kind] of [0, 1, 2, 0, 2, 1].entries()) {
  await phone.locator(`[data-p="a.label-k${kind}"]`).dispatchEvent('click');
  await teacher.waitForFunction((n) => window.dars.hub.state.a.lab.length === n + 1, i);
}
for (let i = 0; i < 4; i++) await teacher.keyboard.press('Enter');
await teacher.waitForFunction(() => window.dars.hub.state.a.n === 3);
await same('7-exam');
await teacher.click('[data-s="4"]');
if (out) { // a finger needs the 3D world
  await phone.waitForFunction(() => window.dars.show.stage.paper?.visible);
  const spots = await phone.evaluate(() => {
    const { stage } = window.dars.show;
    return Array.from({ length: 41 }, (_, i) => stage.toScreen([0.95 + 2.2 * Math.cos((i / 40) * 6.283), 0.3 + 2.1 * Math.sin((i / 40) * 6.283), 0]));
  });
  await phone.mouse.move(spots[0].x, spots[0].y);
  await phone.mouse.down();
  for (const p of spots) await phone.mouse.move(p.x, p.y);
  await phone.mouse.up();
  await teacher.waitForFunction(() => window.dars.hub.state.a.ink.filter(Boolean).length > 15);
  await phone.waitForTimeout(600);
  assert.equal(await phone.evaluate(() => window.dars.show.state.a.ink.join()), await teacher.evaluate(() => window.dars.hub.state.a.ink.join()));
  await same('7-drawing');
}
// the fifth lesson: the name comes along, Yasin writes a sentence and picks a word on his phone
await teacher.selectOption('.which', 'talk');
await teacher.waitForFunction(() => window.dars.hub.state.lesson === 'talk' && window.dars.hub.state.a.name === 'پشمک');
await teacher.click('[data-s="1"]');
await teacher.keyboard.press('Enter');
await teacher.waitForFunction(() => window.dars.hub.state.w.n === 1);
await press(phone, { type: 'w.read' });
await press(phone, { type: 'w.read' });
await phone.fill('.ask input', 'یاسین عاشق پیتزاست');
await phone.click('.ask button');
await teacher.waitForFunction(() => window.dars.hub.state.w.own[0] === 'یاسین عاشق پیتزاست');
await same('8-book');
await teacher.click('[data-s="2"]');
await press(phone, { type: 'w.next' });
if (out) {
  await phone.waitForTimeout(2500);
  const spot = await phone.evaluate(() => window.dars.show.stage.toScreen([4.35, -1.1, 0])); // the first crate
  const word = await phone.evaluate(() => window.dars.show.stage.columns[0].goal.word);
  await phone.touchscreen.tap(spot.x, spot.y);
  await teacher.waitForFunction((x) => window.dars.hub.state.w.say[1] === x, word);
}
await press(phone, { type: 'w.run' });
await same('8-story');
await teacher.click('[data-s="4"]');
await teacher.fill('.do [name="v"]', 'لگو');
await teacher.keyboard.press('Enter');
await teacher.waitForFunction(() => window.dars.hub.state.w.who === 'لگو');
await same('8-ask');
// the sixth lesson: Yasin chooses a word, draws a line and finds a mistake on his phone
await teacher.selectOption('.which', 'paint');
await teacher.waitForFunction(() => window.dars.hub.state.lesson === 'paint' && window.dars.hub.state.a.name === 'پشمک');
await teacher.keyboard.press('Enter');
await teacher.waitForFunction(() => window.dars.hub.state.p.lv === 1);
await same('9-snow');
await teacher.click('[data-s="2"]');
await press(phone, { type: 'p.say', i: 2 });
if (out) {
  const spots = await phone.evaluate(() => [[-1, 2], [1.5, 2], [1.5, -0.5]].map(([x, y]) => window.dars.show.stage.toScreen([x, y, 0])));
  await phone.mouse.move(spots[0].x, spots[0].y);
  await phone.mouse.down();
  for (const q of spots) await phone.mouse.move(q.x, q.y, { steps: 6 });
  await phone.mouse.up();
  await teacher.waitForFunction(() => window.dars.hub.state.p.ink.filter(Boolean).length > 8);
}
await press(phone, { type: 'p.go' });
await teacher.waitForFunction(() => window.dars.hub.state.p.on);
if (out) for (const page of [show, phone]) await page.waitForFunction(() => window.dars.show.stage.step === 16, null, { timeout: 90000 });
await same('9-house');
await teacher.click('[data-s="4"]');
if (out) {
  await phone.waitForTimeout(2500);
  const spot = await phone.evaluate(() => window.dars.show.stage.toScreen([0.95 + (404 / 512 - 0.5) * 6.5, 1.15 + (0.5 - 88 / 512) * 6.5, 0.35]));
  await phone.touchscreen.tap(spot.x, spot.y);
  await teacher.waitForFunction(() => window.dars.hub.state.p.found[0] === 1);
}
await same('9-detective');
// the duel: Yasin locks on his phone, his brother with a key; nobody is told too early
await teacher.selectOption('.which', 'duel');
await teacher.waitForFunction(() => window.dars.hub.state.lesson === 'duel' && window.dars.hub.state.turn);
await teacher.click('[data-s="1"]');
await teacher.keyboard.press('Enter'); // nobody has answered: Enter must not give it away
await press(phone, { type: 'd.lock', w: 0, v: 1 });
await teacher.waitForFunction(() => window.dars.hub.state.d.r[1].lk[0] === 1);
await phone.evaluate(() => window.dars.show.act({ type: 'd.lock', w: 1, v: 0 })); // he can never press for his brother
await same('10-one');
assert.equal(await teacher.evaluate(() => window.dars.hub.state.d.r[1].lk[1]), null);
assert.match(await show.locator('.panel').textContent(), /یاسین قفل کرده/);
await teacher.keyboard.press('3');
await teacher.waitForFunction(() => window.dars.hub.state.d.r[1].lk[1] === 2);
await teacher.keyboard.press('Enter');
await same('10-open');
assert.deepEqual(await teacher.evaluate(() => window.dars.hub.state.d.pts), [1, 0]);
await teacher.click('[data-s="3"]');
await press(phone, { type: 'd.card', i: 4, w: 0 });
await teacher.waitForFunction(() => window.dars.hub.state.d.c === 4);
await press(teacher, { type: 'd.star', i: 3 });
await same('10-card');
await teacher.click('[data-s="4"]');
await teacher.keyboard.press('Enter');
await same('10-end');
for (const [kind, name] of [['cert', 'govahi-yasin.png'], ['sheet', 'javab-haye-talayi.png']]) {
  const [file] = await Promise.all([phone.waitForEvent('download'), phone.locator(`[data-paper="${kind}"]`).dispatchEvent('click')]);
  assert.equal(file.suggestedFilename(), name);
  if (out) await file.saveAs(`${out}/${name}`);
}
const wide = [];
for (const page of [teacher, show, phone]) wide.push(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
assert.deepEqual(wide, [0, 0, 0], 'no sideways scrolling');
const real = errors.filter((e) => !/ERR_INTERNET_DISCONNECTED|WebSocket|GPU stall|WebGL/.test(e));
assert.deepEqual(real, []);
console.log('RESULT=OK browser');
await browser.close();
server.close();
